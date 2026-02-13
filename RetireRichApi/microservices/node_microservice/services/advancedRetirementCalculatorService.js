// advancedRetirementCalculatorService.js
// Advanced retirement calculator with complex data inputs
const { math } = require('../helpers/commonIncludes');
const log4js = require('log4js');
const logger = log4js.getLogger('AdvancedRetirementCalculatorService');
const assumptionController = require('../controllers/assumptionController');

/**
 * Advanced retirement calculator with complex data inputs
 * @param {object} input - Advanced retirement calculation input
 * @param {object} input.personalDetails - Personal details without PII
 * @param {number} input.personalDetails.age - Current age
 * @param {number} input.personalDetails.retirementAge - Planned retirement age
 * @param {string} input.personalDetails.gender - Gender (male/female/other)
 * @param {object[]} input.investments - Array of investment objects
 * @param {object[]} input.dependents - Array of dependent objects
 * @param {object[]} input.goals - Array of future goal objects
 * @param {number} input.monthlyExpenses - Current monthly expenses
 * @param {number} input.inflationRate - Optional: Annual inflation rate (defaults from DB)
 * @param {number} input.lifeExpectancy - Optional: Life expectancy (defaults from DB)
 * @param {string} input.currency - Currency code (default: INR)
 * @returns {object} Advanced retirement calculation results
 */
exports.calculateAdvancedRetirement = async (input) => {
  try {
    logger.info('Advanced Retirement Calculator - Input:', JSON.stringify(input, null, 2));

    // Get system defaults
    const systemAssumptions = await assumptionController.getUserAssumptionsFromDB();
    logger.info('System assumptions loaded:', JSON.stringify(systemAssumptions, null, 2));

    // Extract and validate inputs
    const {
      personalDetails,
      investments = [],
      dependents = [],
      goals = [],
      monthlyExpenses,
      inflationRate = systemAssumptions.inflationRate * 100, // Convert to percentage
      lifeExpectancy = systemAssumptions.lifeExpectancy,
      currency = 'INR'
    } = input;

    // Validate personal details
    if (!personalDetails || !personalDetails.age || !personalDetails.retirementAge) {
      throw new Error('Personal details with age and retirement age are required');
    }

    const { age, retirementAge, gender = 'not_specified' } = personalDetails;

    // Basic validations
    if (age >= retirementAge) {
      throw new Error('Current age must be less than retirement age');
    }
    if (retirementAge >= lifeExpectancy) {
      throw new Error('Retirement age must be less than life expectancy');
    }
    if (!monthlyExpenses || monthlyExpenses <= 0) {
      throw new Error('Monthly expenses must be greater than 0');
    }

    // Convert inflation rate to decimal
    const inflationRateDecimal = inflationRate / 100;
    const currentYear = new Date().getFullYear();

    // Calculate time periods
    const yearsToRetirement = retirementAge - age;
    const retirementYears = lifeExpectancy - retirementAge;

    logger.info(`Years to retirement: ${yearsToRetirement}, Retirement years: ${retirementYears}`);

    // ========================================
    // STEP 1: Process and Calculate Current Investments
    // ========================================
    const investmentSummary = processInvestments(investments, yearsToRetirement);
    logger.info('Investment summary:', JSON.stringify(investmentSummary, null, 2));

    // ========================================
    // STEP 2: Process Dependents and Calculate Dependent Expenses
    // ========================================
    const dependentsSummary = processDependents(dependents, age, retirementAge, inflationRateDecimal, currentYear);
    logger.info('Dependents summary:', JSON.stringify(dependentsSummary, null, 2));

    // ========================================
    // STEP 3: Process Goals and Inflate Them
    // ========================================
    const goalsSummary = processGoals(goals, currentYear, inflationRateDecimal);
    logger.info('Goals summary:', JSON.stringify(goalsSummary, null, 2));

    // ========================================
    // STEP 4: Calculate Monthly Expenses at Retirement (inflated)
    // ========================================
    const monthlyExpensesAtRetirement = monthlyExpenses * Math.pow(1 + inflationRateDecimal, yearsToRetirement);
    const annualExpensesAtRetirement = monthlyExpensesAtRetirement * 12;
    
    logger.info(`Monthly expenses at retirement: ${monthlyExpensesAtRetirement}`);

    // ========================================
    // STEP 5: Calculate Required Retirement Corpus
    // Using inflation-adjusted withdrawal with post-retirement returns
    // ========================================
    const postRetirementReturn = systemAssumptions.postRetirementReturn || 0.07;
    let requiredCorpus = 0;
    let yearlyExpense = annualExpensesAtRetirement;
    const yearlyBreakdown = [];

    for (let year = 0; year < retirementYears; year++) {
      // Calculate present value of future expense
      const pvOfExpense = yearlyExpense / Math.pow(1 + postRetirementReturn, year);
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

    logger.info(`Base required retirement corpus: ${requiredCorpus}`);

    // ========================================
    // STEP 6: Add Goals to Required Corpus
    // Goals that fall within retirement period are added to corpus requirement
    // ========================================
    const totalGoalsCorpus = goalsSummary.totalInflatedAmount;
    const totalRequiredCorpus = requiredCorpus + totalGoalsCorpus;

    logger.info(`Total required corpus (with goals): ${totalRequiredCorpus}`);

    // ========================================
    // STEP 7: Calculate Total Corpus at Retirement
    // ========================================
    const totalCorpusAtRetirement = investmentSummary.totalFutureValue;
    
    logger.info(`Total corpus at retirement: ${totalCorpusAtRetirement}`);

    // ========================================
    // STEP 8: Calculate Shortfall/Surplus
    // ========================================
    const shortfall = Math.max(0, totalRequiredCorpus - totalCorpusAtRetirement);
    const surplus = Math.max(0, totalCorpusAtRetirement - totalRequiredCorpus);
    const readinessPercentage = (totalCorpusAtRetirement / totalRequiredCorpus) * 100;

    // ========================================
    // STEP 9: Calculate Additional Monthly Investment Required
    // ========================================
    let additionalMonthlyInvestmentRequired = 0;
    if (shortfall > 0) {
      // Use average investment return rate
      const avgReturnRate = investmentSummary.avgReturnRate || 0.10;
      const monthlyRate = avgReturnRate / 12;
      const months = yearsToRetirement * 12;
      
      if (months > 0) {
        additionalMonthlyInvestmentRequired = shortfall / 
          (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
      }
    }

    // ========================================
    // STEP 10: Get Readiness Message
    // ========================================
    const readinessMessage = getReadinessMessage(readinessPercentage);

    // ========================================
    // STEP 11: Calculate Risk Factors
    // ========================================
    const riskFactors = calculateRiskFactors(
      dependentsSummary,
      investmentSummary,
      goalsSummary,
      shortfall,
      age
    );

    // ========================================
    // STEP 12: Prepare Response
    // ========================================
    const result = {
      success: true,
      currency: currency,
      inputs: {
        age,
        retirementAge,
        lifeExpectancy,
        monthlyExpenses,
        inflationRate,
        totalInvestments: investments.length,
        totalDependents: dependents.length,
        totalGoals: goals.length
      },
      calculations: {
        yearsToRetirement,
        retirementYears,
        monthlyExpensesAtRetirement: Math.round(monthlyExpensesAtRetirement),
        annualExpensesAtRetirement: Math.round(annualExpensesAtRetirement),
        totalCorpusAtRetirement: Math.round(totalCorpusAtRetirement),
        requiredRetirementCorpus: Math.round(requiredCorpus),
        totalRequiredCorpusWithGoals: Math.round(totalRequiredCorpus),
        shortfall: Math.round(shortfall),
        surplus: Math.round(surplus),
        readinessPercentage: Math.round(readinessPercentage * 100) / 100,
        readinessMessage,
        additionalMonthlyInvestmentRequired: Math.round(additionalMonthlyInvestmentRequired)
      },
      investmentSummary,
      dependentsSummary,
      goalsSummary,
      yearlyBreakdown,
      riskFactors,
      recommendations: generateAdvancedRecommendations(
        readinessPercentage,
        investmentSummary,
        goalsSummary,
        riskFactors,
        additionalMonthlyInvestmentRequired
      )
    };

    logger.info('Advanced Retirement Calculator - Result calculated successfully');
    return result;

  } catch (error) {
    logger.error('Error in advanced retirement calculation:', error);
    throw error;
  }
};

/**
 * Process investments and calculate future values
 * @param {array} investments - Array of investment objects
 * @param {number} yearsToRetirement - Years until retirement
 * @returns {object} Investment summary
 */
function processInvestments(investments, yearsToRetirement) {
  const summary = {
    investments: [],
    totalCurrentValue: 0,
    totalFutureValue: 0,
    avgReturnRate: 0,
    diversification: {}
  };

  if (!investments || investments.length === 0) {
    return summary;
  }

  let totalWeightedReturn = 0;

  investments.forEach(investment => {
    const {
      type,
      currentValue = 0,
      returnRate = 10, // Default 10% return
      isLiquid = true,
      name = 'Unnamed Investment'
    } = investment;

    // Calculate future value
    const futureValue = currentValue * Math.pow(1 + returnRate / 100, yearsToRetirement);
    
    summary.investments.push({
      name,
      type,
      currentValue: Math.round(currentValue),
      futureValue: Math.round(futureValue),
      returnRate,
      growth: Math.round(futureValue - currentValue),
      isLiquid
    });

    summary.totalCurrentValue += currentValue;
    summary.totalFutureValue += futureValue;
    totalWeightedReturn += (currentValue * returnRate);

    // Track diversification
    if (!summary.diversification[type]) {
      summary.diversification[type] = {
        count: 0,
        currentValue: 0,
        futureValue: 0
      };
    }
    summary.diversification[type].count++;
    summary.diversification[type].currentValue += currentValue;
    summary.diversification[type].futureValue += futureValue;
  });

  // Calculate average return rate (weighted)
  if (summary.totalCurrentValue > 0) {
    summary.avgReturnRate = totalWeightedReturn / (summary.totalCurrentValue * 100);
  }

  summary.totalCurrentValue = Math.round(summary.totalCurrentValue);
  summary.totalFutureValue = Math.round(summary.totalFutureValue);

  return summary;
}

/**
 * Process dependents and calculate their expenses
 * @param {array} dependents - Array of dependent objects
 * @param {number} currentAge - Current age of user
 * @param {number} retirementAge - Retirement age of user
 * @param {number} inflationRate - Inflation rate (decimal)
 * @param {number} currentYear - Current year
 * @returns {object} Dependents summary
 */
function processDependents(dependents, currentAge, retirementAge, inflationRate, currentYear) {
  const summary = {
    dependents: [],
    totalCount: 0,
    estimatedExpenses: 0,
    byRelationship: {}
  };

  if (!dependents || dependents.length === 0) {
    return summary;
  }

  dependents.forEach(dependent => {
    const {
      relationship,
      age,
      gender = 'not_specified',
      annualExpense = 0
    } = dependent;

    // Calculate years until retirement
    const yearsToRetirement = retirementAge - currentAge;
    
    // Estimate total expenses until retirement (inflated)
    let totalExpense = 0;
    for (let year = 0; year < yearsToRetirement; year++) {
      totalExpense += annualExpense * Math.pow(1 + inflationRate, year);
    }

    summary.dependents.push({
      relationship,
      age,
      gender,
      annualExpense: Math.round(annualExpense),
      estimatedTotalExpenseTillRetirement: Math.round(totalExpense)
    });

    summary.totalCount++;
    summary.estimatedExpenses += totalExpense;

    // Track by relationship
    if (!summary.byRelationship[relationship]) {
      summary.byRelationship[relationship] = {
        count: 0,
        totalExpense: 0
      };
    }
    summary.byRelationship[relationship].count++;
    summary.byRelationship[relationship].totalExpense += totalExpense;
  });

  summary.estimatedExpenses = Math.round(summary.estimatedExpenses);

  return summary;
}

/**
 * Process goals and inflate them based on target year
 * @param {array} goals - Array of goal objects
 * @param {number} currentYear - Current year
 * @param {number} inflationRate - Inflation rate (decimal)
 * @returns {object} Goals summary
 */
function processGoals(goals, currentYear, inflationRate) {
  const summary = {
    goals: [],
    totalCount: 0,
    totalCurrentAmount: 0,
    totalInflatedAmount: 0,
    byCategory: {}
  };

  if (!goals || goals.length === 0) {
    return summary;
  }

  goals.forEach(goal => {
    const {
      name,
      category = 'other',
      targetYear,
      currentAmount
    } = goal;

    // Validate target year
    if (targetYear < currentYear) {
      logger.warn(`Goal "${name}" has target year ${targetYear} in the past. Using current year.`);
    }

    // Calculate years until goal
    const yearsToGoal = Math.max(0, targetYear - currentYear);
    
    // Inflate the goal amount
    const inflatedAmount = currentAmount * Math.pow(1 + inflationRate, yearsToGoal);

    summary.goals.push({
      name,
      category,
      targetYear,
      yearsToGoal,
      currentAmount: Math.round(currentAmount),
      inflatedAmount: Math.round(inflatedAmount),
      inflationImpact: Math.round(inflatedAmount - currentAmount)
    });

    summary.totalCount++;
    summary.totalCurrentAmount += currentAmount;
    summary.totalInflatedAmount += inflatedAmount;

    // Track by category
    if (!summary.byCategory[category]) {
      summary.byCategory[category] = {
        count: 0,
        totalCurrentAmount: 0,
        totalInflatedAmount: 0
      };
    }
    summary.byCategory[category].count++;
    summary.byCategory[category].totalCurrentAmount += currentAmount;
    summary.byCategory[category].totalInflatedAmount += inflatedAmount;
  });

  summary.totalCurrentAmount = Math.round(summary.totalCurrentAmount);
  summary.totalInflatedAmount = Math.round(summary.totalInflatedAmount);

  return summary;
}

/**
 * Calculate risk factors based on the retirement plan
 * @param {object} dependentsSummary - Dependents summary
 * @param {object} investmentSummary - Investment summary
 * @param {object} goalsSummary - Goals summary
 * @param {number} shortfall - Corpus shortfall
 * @param {number} age - Current age
 * @returns {object} Risk factors
 */
function calculateRiskFactors(dependentsSummary, investmentSummary, goalsSummary, shortfall, age) {
  const risks = [];
  let overallRiskLevel = 'LOW';

  // Check for shortfall
  if (shortfall > 0) {
    const shortfallPercentage = (shortfall / (investmentSummary.totalFutureValue + shortfall)) * 100;
    if (shortfallPercentage > 50) {
      risks.push({
        type: 'HIGH_SHORTFALL',
        severity: 'HIGH',
        message: `Significant corpus shortfall of ${shortfallPercentage.toFixed(0)}%. Immediate action required.`
      });
      overallRiskLevel = 'HIGH';
    } else if (shortfallPercentage > 20) {
      risks.push({
        type: 'MODERATE_SHORTFALL',
        severity: 'MEDIUM',
        message: `Moderate corpus shortfall of ${shortfallPercentage.toFixed(0)}%. Consider increasing investments.`
      });
      if (overallRiskLevel !== 'HIGH') overallRiskLevel = 'MEDIUM';
    } else {
      risks.push({
        type: 'LOW_SHORTFALL',
        severity: 'LOW',
        message: `Minor corpus shortfall of ${shortfallPercentage.toFixed(0)}%. You're close to your goal.`
      });
    }
  }

  // Check investment diversification
  const diversificationCount = Object.keys(investmentSummary.diversification).length;
  if (diversificationCount < 2 && investmentSummary.totalCurrentValue > 0) {
    risks.push({
      type: 'LOW_DIVERSIFICATION',
      severity: 'MEDIUM',
      message: 'Low investment diversification. Consider spreading investments across asset classes.'
    });
    if (overallRiskLevel === 'LOW') overallRiskLevel = 'MEDIUM';
  }

  // Check for dependents
  if (dependentsSummary.totalCount > 3) {
    risks.push({
      type: 'MULTIPLE_DEPENDENTS',
      severity: 'MEDIUM',
      message: `You have ${dependentsSummary.totalCount} dependents. Ensure adequate life and health insurance.`
    });
    if (overallRiskLevel === 'LOW') overallRiskLevel = 'MEDIUM';
  }

  // Check for late start
  if (age > 40 && shortfall > 0) {
    risks.push({
      type: 'LATE_START',
      severity: 'HIGH',
      message: 'Starting retirement planning after 40. Aggressive savings strategy required.'
    });
    overallRiskLevel = 'HIGH';
  }

  // Check for multiple goals
  if (goalsSummary.totalCount > 5) {
    risks.push({
      type: 'MULTIPLE_GOALS',
      severity: 'MEDIUM',
      message: `You have ${goalsSummary.totalCount} goals. Prioritize critical goals.`
    });
    if (overallRiskLevel === 'LOW') overallRiskLevel = 'MEDIUM';
  }

  return {
    overallRiskLevel,
    risks,
    totalRisks: risks.length
  };
}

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
 * Generate advanced recommendations based on calculation results
 * @param {number} readinessPercentage - Retirement readiness percentage
 * @param {object} investmentSummary - Investment summary
 * @param {object} goalsSummary - Goals summary
 * @param {object} riskFactors - Risk factors
 * @param {number} additionalInvestment - Additional monthly investment required
 * @returns {array} Array of recommendation objects
 */
function generateAdvancedRecommendations(readinessPercentage, investmentSummary, goalsSummary, riskFactors, additionalInvestment) {
  const recommendations = [];

  // Investment recommendations
  if (readinessPercentage < 100 && additionalInvestment > 0) {
    recommendations.push({
      category: 'INVESTMENT',
      priority: 'HIGH',
      message: `Increase monthly SIP by ₹${Math.round(additionalInvestment).toLocaleString('en-IN')} to meet your retirement goal.`
    });
  }

  // Diversification recommendations
  const diversificationCount = Object.keys(investmentSummary.diversification).length;
  if (diversificationCount < 3 && investmentSummary.totalCurrentValue > 0) {
    recommendations.push({
      category: 'DIVERSIFICATION',
      priority: 'MEDIUM',
      message: 'Diversify your portfolio across equity, debt, gold, and international assets for better risk management.'
    });
  }

  // Goal prioritization
  if (goalsSummary.totalCount > 5) {
    recommendations.push({
      category: 'GOALS',
      priority: 'MEDIUM',
      message: 'Prioritize your goals. Focus on critical goals like retirement and children\'s education first.'
    });
  }

  // Risk-based recommendations
  if (riskFactors.overallRiskLevel === 'HIGH') {
    recommendations.push({
      category: 'RISK',
      priority: 'HIGH',
      message: 'Your retirement plan has high-risk factors. Consider consulting a financial advisor for personalized guidance.'
    });
  }

  // Emergency fund recommendation
  recommendations.push({
    category: 'EMERGENCY_FUND',
    priority: 'HIGH',
    message: 'Maintain an emergency fund covering 6-12 months of expenses before aggressive investing.'
  });

  // Insurance recommendation
  recommendations.push({
    category: 'INSURANCE',
    priority: 'HIGH',
    message: 'Ensure adequate term life and health insurance coverage for you and your dependents.'
  });

  // Tax optimization
  recommendations.push({
    category: 'TAX',
    priority: 'MEDIUM',
    message: 'Maximize tax-advantaged investments like PPF, ELSS, and NPS to reduce tax burden.'
  });

  // Review frequency
  recommendations.push({
    category: 'REVIEW',
    priority: 'LOW',
    message: 'Review your retirement plan annually and adjust for life changes and market conditions.'
  });

  return recommendations;
}
