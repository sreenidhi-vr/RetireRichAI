// retirementProjectionService.js - Service layer for retirement projection wrapper
// This service uses the new advancedRetirementCalculatorService and provides input/output mapping
// for the ChatGPT Actions API

const advancedRetirementCalculatorService = require('../../services/advancedRetirementCalculatorService');
const logger = require('../../helpers/logger');
const { runMonteCarloProjection } = require('../utils/monteCarloEngine');

/**
 * Maps simplified RR Actions API input to advancedRetirementCalculatorService format
 * @param {object} input - Validated RR Actions API input
 * @returns {object} userData object in advancedRetirementCalculatorService format
 */
function mapRRInputToServiceInput(input) {
  // Build the structure expected by advancedRetirementCalculatorService
  const userData = {
    personalDetails: {
      age: input.age,
      retirementAge: input.retirementAge,
      gender: 'not_specified' // Not provided in RR Actions input
    },
    investments: [],
    dependents: [],
    goals: [],
    monthlyExpenses: input.monthlyExpensesINR,
    inflationRate: input.inflationPct, // Service expects percentage as number (6 not 0.06)
    lifeExpectancy: input.lifeExpectancyAge,
    currency: input.currency
  };

  // Add current corpus as investment if provided
  if (input.currentCorpusINR > 0) {
    userData.investments.push({
      type: 'mutual_fund',
      name: 'Current Retirement Corpus',
      currentValue: input.currentCorpusINR,
      returnRate: input.preRetReturnPct,
      isLiquid: true
    });
  }

  // Add monthly contribution as a calculated investment
  // Convert monthly contributions to future value at retirement
  if (input.monthlyContributionINR > 0) {
    const yearsToRetirement = input.retirementAge - input.age;
    const monthlyRate = (input.preRetReturnPct / 100) / 12;
    const months = yearsToRetirement * 12;
    const futureValueOfContributions = input.monthlyContributionINR * 
      ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
    
    userData.investments.push({
      type: 'ppf',
      name: 'Monthly SIP Contributions (Future Value)',
      currentValue: Math.round(futureValueOfContributions),
      returnRate: 0, // Already at future value
      isLiquid: true
    });
  }

  return userData;
}

/**
 * Maps advancedRetirementCalculatorService output to stable RR Actions API format
 * @param {object} serviceResults - Raw results from advancedRetirementCalculatorService
 * @param {object} input - Original RR Actions API input
 * @returns {object} Stable RR Actions API response format
 */
function mapServiceOutputToRROutput(serviceResults, input) {
  const yearsToRetirement = input.retirementAge - input.age;
  const retirementYears = input.lifeExpectancyAge - input.retirementAge;

  // Calculate corpus from contributions
  const corpusFromCurrent = input.currentCorpusINR * Math.pow(1 + input.preRetReturnPct / 100, yearsToRetirement);
  
  let corpusFromContributions = 0;
  if (input.monthlyContributionINR > 0) {
    const monthlyRate = (input.preRetReturnPct / 100) / 12;
    const months = yearsToRetirement * 12;
    corpusFromContributions = input.monthlyContributionINR * 
      ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
  }

  const totalCorpusAtRetirement = corpusFromCurrent + corpusFromContributions;
  
  // Extract key results from service
  const corpusNeeded = serviceResults.retirementProjection?.totalRetirementCorpusNeeded || 0;
  const shortfall = Math.max(0, corpusNeeded - totalCorpusAtRetirement);
  const surplus = Math.max(0, totalCorpusAtRetirement - corpusNeeded);
  const readinessPercentage = corpusNeeded > 0 ? (totalCorpusAtRetirement / corpusNeeded) * 100 : 100;

  // Build stable response structure
  const response = {
    inputs: {
      currentAge: input.age,
      retirementAge: input.retirementAge,
      lifeExpectancyAge: input.lifeExpectancyAge,
      monthlyExpensesINR: Math.round(input.monthlyExpensesINR),
      currentCorpusINR: Math.round(input.currentCorpusINR),
      monthlyContributionINR: Math.round(input.monthlyContributionINR),
      currency: input.currency
    },
    assumptions: {
      inflationPct: input.inflationPct,
      preRetReturnPct: input.preRetReturnPct,
      postRetReturnPct: input.postRetReturnPct,
      lifeExpectancyAge: input.lifeExpectancyAge
    },
    projection: {
      // Core projection results (stable fields)
      yearsToRetirement: yearsToRetirement,
      retirementYears: retirementYears,
      futureMonthlyExpenseINR: Math.round(serviceResults.retirementProjection?.futureMonthlyExpense || 0),
      annualExpenseAtRetirementINR: Math.round((serviceResults.retirementProjection?.futureMonthlyExpense || 0) * 12),
      totalRetirementCorpusNeededINR: Math.round(corpusNeeded),
      corpusFromCurrentInvestmentsINR: Math.round(corpusFromCurrent),
      corpusFromMonthlyContributionsINR: Math.round(corpusFromContributions),
      totalCorpusAtRetirementINR: Math.round(totalCorpusAtRetirement),
      shortfallINR: Math.round(shortfall),
      surplusINR: Math.round(surplus),
      readinessPercentage: Math.round(readinessPercentage * 100) / 100
    }
  };

  return response;
}

/**
 * Calculate retirement projection using advancedRetirementCalculatorService
 * @param {object} input - Validated RR Actions API input
 * @returns {object} Mapped results in stable RR Actions format
 */
async function calculateRetirementProjectionWrapper(input) {
  try {
    // Map RR input to service input format
    const userData = mapRRInputToServiceInput(input);
    
    logger.info('RR Actions: Calling advancedRetirementCalculatorService.calculateAdvancedRetirement', {
      age: input.age,
      retirementAge: input.retirementAge,
      monthlyExpensesINR: input.monthlyExpensesINR,
      monteCarloEnabled: input.monteCarloEnabled || false
    });

    // Call advanced retirement calculator service (deterministic projection)
    const serviceResults = await advancedRetirementCalculatorService.calculateAdvancedRetirement(userData);
    
    // Map service output to stable RR format
    const rrOutput = mapServiceOutputToRROutput(serviceResults, input);
    
    // Add Monte Carlo simulation results if enabled (NON-BREAKING)
    if (input.monteCarloEnabled && input.volatility !== undefined) {
      logger.info('RR Actions: Running Monte Carlo simulation', {
        simulations: input.simulations || 2000,
        returnModel: input.returnModel || 'normal',
        volatility: input.volatility
      });
      
      const mcOptions = {
        simulations: input.simulations || 2000,
        returnModel: input.returnModel || 'normal',
        expectedReturn: input.expectedReturn !== undefined ? input.expectedReturn : input.preRetReturnPct,
        volatility: input.volatility,
        seed: input.seed
      };
      
      const mcInputs = {
        currentCorpusINR: input.currentCorpusINR,
        monthlyContributionINR: input.monthlyContributionINR,
        age: input.age,
        retirementAge: input.retirementAge
      };
      
      const monteCarloResults = runMonteCarloProjection(mcInputs, mcOptions);
      
      // Add Monte Carlo results to response (non-breaking - new field only)
      rrOutput.monteCarlo = monteCarloResults;
      
      logger.info('RR Actions: Monte Carlo simulation completed', {
        meanCorpus: monteCarloResults.stats.meanCorpus,
        medianCorpus: monteCarloResults.stats.medianCorpus
      });
    }
    
    logger.info('RR Actions: Successfully calculated retirement projection');
    
    return rrOutput;
  } catch (error) {
    logger.error('RR Actions: Error in calculateRetirementProjectionWrapper', {
      error: error.message,
      stack: error.stack
    });
    throw new Error('Failed to calculate retirement projection. Please try again.');
  }
}

module.exports = {
  calculateRetirementProjectionWrapper,
  mapRRInputToServiceInput,
  mapServiceOutputToRROutput
};
