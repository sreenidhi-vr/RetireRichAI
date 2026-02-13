// goalsService.js - Goals planning service with inflation calculations
const logger = require('../../helpers/logger');

// Goal inflation rate: 10% per year
const GOAL_INFLATION_RATE = 0.10;

/**
 * Calculate future value of a goal with 10% YoY inflation
 * @param {number} amountTodayINR - Current amount in INR
 * @param {number} targetYear - Target year for the goal
 * @param {number} currentYear - Current year
 * @returns {number} Future value in INR
 */
function calculateGoalFutureValue(amountTodayINR, targetYear, currentYear) {
  const yearsToGoal = targetYear - currentYear;
  if (yearsToGoal < 0) {
    throw new Error('Target year must be greater than or equal to current year');
  }
  
  const futureValue = amountTodayINR * Math.pow(1 + GOAL_INFLATION_RATE, yearsToGoal);
  return futureValue;
}

/**
 * Process goals array and calculate inflated values
 * @param {Array} goals - Array of goal objects
 * @param {number} currentYear - Current year
 * @returns {object} Processed goals with future values
 */
function processGoals(goals, currentYear) {
  const inflatedGoals = goals.map(goal => {
    const futureValueINR = calculateGoalFutureValue(
      goal.amountTodayINR,
      goal.targetYear,
      currentYear
    );

    return {
      name: goal.name,
      amountTodayINR: Math.round(goal.amountTodayINR),
      targetYear: goal.targetYear,
      futureValueINR: Math.round(futureValueINR),
      yearsToGoal: goal.targetYear - currentYear
    };
  });

  const totalGoalsFutureValueINR = inflatedGoals.reduce(
    (sum, goal) => sum + goal.futureValueINR,
    0
  );

  return {
    inflatedGoals,
    totalGoalsFutureValueINR: Math.round(totalGoalsFutureValueINR)
  };
}

/**
 * Calculate retirement projection with goals
 * @param {object} input - User input with goals
 * @returns {object} Complete goals plan with retirement projection
 */
function calculateGoalsPlan(input) {
  const currentYear = new Date().getFullYear();
  const yearsToRetirement = input.retirementAge - input.age;
  const retirementYears = input.lifeExpectancyAge - input.retirementAge;

  // Convert percentages to decimals
  const inflationRate = input.inflationPct / 100;
  const preRetReturn = input.preRetReturnPct / 100;
  const postRetReturn = input.postRetReturnPct / 100;

  // Calculate future monthly expenses at retirement (inflated)
  const futureMonthlyExpense = input.monthlyExpensesINR * Math.pow(1 + inflationRate, yearsToRetirement);
  const annualExpenseAtRetirement = futureMonthlyExpense * 12;

  // Calculate base retirement corpus needed (without goals)
  let baseRetirementCorpusNeeded = 0;
  let yearlyExpense = annualExpenseAtRetirement;

  for (let year = 0; year < retirementYears; year++) {
    baseRetirementCorpusNeeded += yearlyExpense / Math.pow(1 + postRetReturn, year + 1);
    yearlyExpense *= (1 + inflationRate);
  }

  // Process goals
  const goalsResult = processGoals(input.goals, currentYear);

  // Add goals to retirement corpus
  const totalRetirementCorpusNeeded = baseRetirementCorpusNeeded + goalsResult.totalGoalsFutureValueINR;

  // Calculate corpus accumulated from current investments
  const futureValueCurrentCorpus = input.currentCorpusINR * Math.pow(1 + preRetReturn, yearsToRetirement);

  // Calculate corpus from monthly contributions
  let corpusFromContributions = 0;
  if (input.monthlyContributionINR > 0) {
    const monthlyRate = preRetReturn / 12;
    const months = yearsToRetirement * 12;
    corpusFromContributions = input.monthlyContributionINR * 
      ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
  }

  const totalCorpusAtRetirement = futureValueCurrentCorpus + corpusFromContributions;
  const shortfall = Math.max(0, totalRetirementCorpusNeeded - totalCorpusAtRetirement);
  const surplus = Math.max(0, totalCorpusAtRetirement - totalRetirementCorpusNeeded);
  const readinessPercentage = totalRetirementCorpusNeeded > 0 
    ? Math.min(100, (totalCorpusAtRetirement / totalRetirementCorpusNeeded) * 100)
    : 100;

  return {
    inputs: {
      currentAge: input.age,
      retirementAge: input.retirementAge,
      lifeExpectancyAge: input.lifeExpectancyAge,
      monthlyExpensesINR: Math.round(input.monthlyExpensesINR),
      currentCorpusINR: Math.round(input.currentCorpusINR),
      monthlyContributionINR: Math.round(input.monthlyContributionINR),
      numberOfGoals: input.goals.length
    },
    goals: {
      inflatedGoals: goalsResult.inflatedGoals,
      totalGoalsFutureValueINR: goalsResult.totalGoalsFutureValueINR,
      goalInflationRate: `${GOAL_INFLATION_RATE * 100}%`
    },
    projection: {
      yearsToRetirement,
      retirementYears,
      futureMonthlyExpenseINR: Math.round(futureMonthlyExpense),
      annualExpenseAtRetirementINR: Math.round(annualExpenseAtRetirement),
      baseRetirementCorpusINR: Math.round(baseRetirementCorpusNeeded),
      totalGoalsAmountINR: goalsResult.totalGoalsFutureValueINR,
      totalRetirementCorpusNeededINR: Math.round(totalRetirementCorpusNeeded),
      corpusFromCurrentInvestmentsINR: Math.round(futureValueCurrentCorpus),
      corpusFromMonthlyContributionsINR: Math.round(corpusFromContributions),
      totalCorpusAtRetirementINR: Math.round(totalCorpusAtRetirement),
      shortfallINR: Math.round(shortfall),
      surplusINR: Math.round(surplus),
      readinessPercentage: Math.round(readinessPercentage * 100) / 100
    },
    assumptions: {
      inflationPct: input.inflationPct,
      preRetReturnPct: input.preRetReturnPct,
      postRetReturnPct: input.postRetReturnPct,
      goalInflationPct: GOAL_INFLATION_RATE * 100
    },
    simplificationNote: 'Goal costs are added to required retirement corpus. Each goal is inflated at 10% annually.'
  };
}

module.exports = {
  GOAL_INFLATION_RATE,
  calculateGoalFutureValue,
  processGoals,
  calculateGoalsPlan
};
