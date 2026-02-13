// simpleRetirementCalculatorService.js
// Simple retirement calculator with flat structure - basic version
const { math } = require('../helpers/commonIncludes');
const log4js = require('log4js');
const logger = log4js.getLogger('SimpleRetirementCalculatorService');

/**
 * Simple retirement calculator with flat input structure
 * @param {object} input - Simple retirement calculation input
 * @param {number} input.age - Current age
 * @param {number} input.retirementAge - Planned retirement age
 * @param {number} input.lifeExpectancy - Life expectancy age
 * @param {number} input.monthlyExpenses - Current monthly expenses
 * @param {number} input.currentCorpus - Current retirement corpus
 * @param {number} input.monthlyContribution - Monthly contribution towards retirement
 * @param {number} input.inflationRate - Annual inflation rate (in percentage, e.g., 6 for 6%)
 * @param {number} input.preRetirementReturn - Expected returns before retirement (in percentage)
 * @param {number} input.postRetirementReturn - Expected returns after retirement (in percentage)
 * @param {string} input.currency - Currency code (default: INR)
 * @returns {object} Simple retirement calculation results
 */
exports.calculateSimpleRetirement = async (input) => {
  try {
    logger.info('Simple Retirement Calculator - Input:', JSON.stringify(input, null, 2));

    // Validate inputs
    const {
      age,
      retirementAge,
      lifeExpectancy,
      monthlyExpenses,
      currentCorpus = 0,
      monthlyContribution = 0,
      inflationRate = 6,
      preRetirementReturn = 10,
      postRetirementReturn = 7,
      currency = 'INR'
    } = input;

    // Basic validations
    if (age >= retirementAge) {
      throw new Error('Current age must be less than retirement age');
    }
    if (retirementAge >= lifeExpectancy) {
      throw new Error('Retirement age must be less than life expectancy');
    }
    if (monthlyExpenses <= 0) {
      throw new Error('Monthly expenses must be greater than 0');
    }

    // Convert percentages to decimals
    const inflationRateDecimal = inflationRate / 100;
    const preRetRateDecimal = preRetirementReturn / 100;
    const postRetRateDecimal = postRetirementReturn / 100;

    // Calculate time periods
    const yearsToRetirement = retirementAge - age;
    const retirementYears = lifeExpectancy - retirementAge;

    logger.info(`Years to retirement: ${yearsToRetirement}, Retirement years: ${retirementYears}`);

    // ========================================
    // STEP 1: Calculate Future Value of Current Corpus at Retirement
    // ========================================
    const futureValueOfCurrentCorpus = currentCorpus * Math.pow(1 + preRetRateDecimal, yearsToRetirement);
    
    logger.info(`Future value of current corpus: ${futureValueOfCurrentCorpus}`);

    // ========================================
    // STEP 2: Calculate Future Value of Monthly Contributions (SIP)
    // Formula: FV = P × [((1 + r)^n - 1) / r] × (1 + r)
    // where r = monthly return rate, n = number of months
    // ========================================
    let futureValueOfContributions = 0;
    if (monthlyContribution > 0) {
      const monthlyPreRetRate = preRetRateDecimal / 12;
      const totalMonths = yearsToRetirement * 12;
      futureValueOfContributions = monthlyContribution * 
        ((Math.pow(1 + monthlyPreRetRate, totalMonths) - 1) / monthlyPreRetRate) * 
        (1 + monthlyPreRetRate);
    }
    
    logger.info(`Future value of contributions: ${futureValueOfContributions}`);

    // ========================================
    // STEP 3: Total Corpus at Retirement
    // ========================================
    const totalCorpusAtRetirement = futureValueOfCurrentCorpus + futureValueOfContributions;
    
    logger.info(`Total corpus at retirement: ${totalCorpusAtRetirement}`);

    // ========================================
    // STEP 4: Calculate Monthly Expenses at Retirement (inflated)
    // ========================================
    const monthlyExpensesAtRetirement = monthlyExpenses * Math.pow(1 + inflationRateDecimal, yearsToRetirement);
    const annualExpensesAtRetirement = monthlyExpensesAtRetirement * 12;
    
    logger.info(`Monthly expenses at retirement: ${monthlyExpensesAtRetirement}`);

    // ========================================
    // STEP 5: Calculate Required Retirement Corpus
    // Using inflation-adjusted withdrawal method
    // ========================================
    let requiredCorpus = 0;
    let yearlyExpense = annualExpensesAtRetirement;
    const yearlyBreakdown = [];

    for (let year = 0; year < retirementYears; year++) {
      // Calculate present value of future expense
      const pvOfExpense = yearlyExpense / Math.pow(1 + postRetRateDecimal, year);
      requiredCorpus += pvOfExpense;
      
      // Store breakdown for first 10 years and last year
      if (year < 10 || year === retirementYears - 1) {
        yearlyBreakdown.push({
          year: year + 1,
          age: retirementAge + year,
          annualExpense: Math.round(yearlyExpense),
          monthlyExpense: Math.round(yearlyExpense / 12)
        });
      }
      
      // Inflate expense for next year
      yearlyExpense *= (1 + inflationRateDecimal);
    }

    logger.info(`Required retirement corpus: ${requiredCorpus}`);

    // ========================================
    // STEP 6: Calculate Shortfall/Surplus
    // ========================================
    const shortfall = Math.max(0, requiredCorpus - totalCorpusAtRetirement);
    const surplus = Math.max(0, totalCorpusAtRetirement - requiredCorpus);
    const readinessPercentage = (totalCorpusAtRetirement / requiredCorpus) * 100;

    // ========================================
    // STEP 7: Calculate Additional Monthly Investment Required
    // ========================================
    let additionalMonthlyInvestmentRequired = 0;
    if (shortfall > 0) {
      const monthlyRate = preRetRateDecimal / 12;
      const months = yearsToRetirement * 12;
      // Solve for P in FV = P × [((1 + r)^n - 1) / r] × (1 + r)
      additionalMonthlyInvestmentRequired = shortfall / 
        (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
    }

    // ========================================
    // STEP 8: Get Readiness Message
    // ========================================
    const readinessMessage = getReadinessMessage(readinessPercentage);

    // ========================================
    // STEP 9: Prepare Response
    // ========================================
    const result = {
      success: true,
      currency: currency,
      inputs: {
        age,
        retirementAge,
        lifeExpectancy,
        monthlyExpenses,
        currentCorpus,
        monthlyContribution,
        inflationRate,
        preRetirementReturn,
        postRetirementReturn
      },
      calculations: {
        yearsToRetirement,
        retirementYears,
        monthlyExpensesAtRetirement: Math.round(monthlyExpensesAtRetirement),
        annualExpensesAtRetirement: Math.round(annualExpensesAtRetirement),
        futureValueOfCurrentCorpus: Math.round(futureValueOfCurrentCorpus),
        futureValueOfContributions: Math.round(futureValueOfContributions),
        totalCorpusAtRetirement: Math.round(totalCorpusAtRetirement),
        requiredRetirementCorpus: Math.round(requiredCorpus),
        shortfall: Math.round(shortfall),
        surplus: Math.round(surplus),
        readinessPercentage: Math.round(readinessPercentage * 100) / 100,
        readinessMessage,
        additionalMonthlyInvestmentRequired: Math.round(additionalMonthlyInvestmentRequired)
      },
      yearlyBreakdown,
      recommendations: generateRecommendations(readinessPercentage, additionalMonthlyInvestmentRequired, shortfall)
    };

    logger.info('Simple Retirement Calculator - Result calculated successfully');
    return result;

  } catch (error) {
    logger.error('Error in simple retirement calculation:', error);
    throw error;
  }
};

/**
 * Get readiness message based on percentage
 * @param {number} percentage - Retirement readiness percentage
 * @returns {string} Message
 */
function getReadinessMessage(percentage) {
  if (percentage >= 100) {
    return "Congratulations! You're on track for a secure retirement with no shortfall.";
  } else if (percentage >= 75) {
    return "You're almost there! RetireRich can help with the final steps to ensure you achieve your goal.";
  } else if (percentage >= 50) {
    return "You're well on your way! Let RetireRich optimize your plan to help you reach the finish line.";
  } else if (percentage >= 25) {
    return "You're making progress! RetireRich can help fine-tune your plan and get you closer to your goal.";
  } else {
    return "You're just starting out, and RetireRich can help refine your strategy. Keep pushing forward!";
  }
}

/**
 * Generate recommendations based on calculation results
 * @param {number} readinessPercentage - Retirement readiness percentage
 * @param {number} additionalInvestment - Additional monthly investment required
 * @param {number} shortfall - Corpus shortfall
 * @returns {array} Array of recommendation strings
 */
function generateRecommendations(readinessPercentage, additionalInvestment, shortfall) {
  const recommendations = [];

  if (readinessPercentage >= 100) {
    recommendations.push('You have sufficient corpus for retirement. Consider diversifying your investments.');
    recommendations.push('Review your retirement plan annually to stay on track.');
  } else {
    if (additionalInvestment > 0) {
      recommendations.push(`Increase your monthly SIP by ₹${Math.round(additionalInvestment).toLocaleString('en-IN')} to meet your retirement goal.`);
    }
    recommendations.push('Consider starting investments early to leverage the power of compounding.');
    recommendations.push('Diversify your portfolio across equity, debt, and other asset classes.');
    recommendations.push('Review and optimize your expenses to increase savings rate.');
  }

  return recommendations;
}
