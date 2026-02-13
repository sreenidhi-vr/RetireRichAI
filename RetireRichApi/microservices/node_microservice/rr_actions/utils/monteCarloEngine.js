// monteCarloEngine.js - Monte Carlo simulation engine for retirement projections
// Provides variance/volatility modeling for investment returns

/**
 * Seeded random number generator (LCG algorithm)
 * @param {number} seed - Initial seed value
 * @returns {function} Random number generator function (0 to 1)
 */
function createSeededRandom(seed) {
  let state = seed || Math.floor(Math.random() * 2147483647);
  // Linear Congruential Generator parameters
  const a = 1664525;
  const c = 1013904223;
  const m = 2 ** 32;
  
  return function() {
    state = (a * state + c) % m;
    return state / m;
  };
}

/**
 * Box-Muller transform to generate normal(0,1) random numbers
 * @param {function} random - Random number generator (0 to 1)
 * @returns {number} Random number from standard normal distribution
 */
function boxMuller(random) {
  let u1 = random();
  let u2 = random();
  
  // Ensure u1 is never 0 to avoid log(0)
  while (u1 === 0) {
    u1 = random();
  }
  
  // Box-Muller transform
  const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return z0;
}

/**
 * Generate a random annual return rate using specified distribution model
 * @param {number} expectedReturn - Expected annual return (as decimal, e.g., 0.10 for 10%)
 * @param {number} volatility - Annual volatility/std dev (as decimal, e.g., 0.15 for 15%)
 * @param {string} returnModel - "normal" or "lognormal"
 * @param {function} random - Random number generator
 * @returns {number} Random annual return rate (as decimal)
 */
function sampleAnnualReturn(expectedReturn, volatility, returnModel, random) {
  const z = boxMuller(random);
  
  if (returnModel === 'lognormal') {
    // For lognormal: ln(1+R) ~ Normal(mu, sigma^2)
    // Where mu = ln(1+expectedReturn) - 0.5*sigma^2
    // This ensures E[1+R] = 1+expectedReturn
    const sigma = volatility;
    const mu = Math.log(1 + expectedReturn) - 0.5 * sigma * sigma;
    const logReturn = mu + sigma * z;
    const returnRate = Math.exp(logReturn) - 1;
    return returnRate;
  } else {
    // Normal distribution: R ~ Normal(expectedReturn, volatility^2)
    const returnRate = expectedReturn + volatility * z;
    return returnRate;
  }
}

/**
 * Clamp return rate to prevent extreme negative returns that would blow up portfolio
 * @param {number} returnRate - Return rate (as decimal)
 * @returns {number} Clamped return rate
 */
function clampReturn(returnRate) {
  // Prevent returns below -95% (portfolio can't lose more than 95% in a year)
  const MIN_RETURN = -0.95;
  const MAX_RETURN = 5.0; // Cap at 500% to prevent unrealistic outliers
  return Math.max(MIN_RETURN, Math.min(MAX_RETURN, returnRate));
}

/**
 * Run a single Monte Carlo simulation for retirement projection
 * @param {object} inputs - Projection inputs
 * @param {object} options - Monte Carlo options
 * @param {function} random - Random number generator
 * @returns {number} Final corpus at retirement (INR)
 */
function runSingleSimulation(inputs, options, random) {
  const {
    currentCorpusINR,
    monthlyContributionINR,
    age,
    retirementAge
  } = inputs;
  
  const {
    expectedReturn,
    volatility,
    returnModel
  } = options;
  
  const yearsToRetirement = retirementAge - age;
  let corpus = currentCorpusINR;
  
  // Simulate year by year
  for (let year = 0; year < yearsToRetirement; year++) {
    // Sample random annual return
    let annualReturn = sampleAnnualReturn(expectedReturn, volatility, returnModel, random);
    annualReturn = clampReturn(annualReturn);
    
    // Add monthly contributions for the year (simplified: add at year start)
    corpus += monthlyContributionINR * 12;
    
    // Apply annual return
    corpus = corpus * (1 + annualReturn);
    
    // Ensure corpus doesn't go negative (safety check)
    corpus = Math.max(0, corpus);
  }
  
  return corpus;
}

/**
 * Calculate percentile from sorted array
 * @param {number[]} sortedArray - Sorted array of numbers
 * @param {number} percentile - Percentile (0-100)
 * @returns {number} Percentile value
 */
function calculatePercentile(sortedArray, percentile) {
  if (sortedArray.length === 0) return 0;
  
  const index = (percentile / 100) * (sortedArray.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const weight = index - lower;
  
  if (lower === upper) {
    return sortedArray[lower];
  }
  
  return sortedArray[lower] * (1 - weight) + sortedArray[upper] * weight;
}

/**
 * Run Monte Carlo simulation for retirement projection
 * @param {object} inputs - Validated RR Actions API input
 * @param {object} mcOptions - Monte Carlo options
 * @returns {object} Monte Carlo statistics
 */
function runMonteCarloProjection(inputs, mcOptions) {
  const {
    simulations = 2000,
    returnModel = 'normal',
    expectedReturn,
    volatility,
    seed
  } = mcOptions;
  
  // Clamp simulations to reasonable range
  const numSimulations = Math.max(200, Math.min(5000, simulations));
  
  // Convert expectedReturn from percentage to decimal if needed
  const expectedReturnDecimal = expectedReturn > 1 ? expectedReturn / 100 : expectedReturn;
  const volatilityDecimal = volatility > 1 ? volatility / 100 : volatility;
  
  // Create random number generator (seeded if seed provided)
  const random = seed !== undefined && seed !== null 
    ? createSeededRandom(seed)
    : createSeededRandom(Date.now());
  
  // Run simulations
  const results = [];
  for (let i = 0; i < numSimulations; i++) {
    const finalCorpus = runSingleSimulation(inputs, {
      expectedReturn: expectedReturnDecimal,
      volatility: volatilityDecimal,
      returnModel
    }, random);
    results.push(finalCorpus);
  }
  
  // Sort results for percentile calculations
  results.sort((a, b) => a - b);
  
  // Calculate statistics
  const mean = results.reduce((sum, val) => sum + val, 0) / results.length;
  const median = calculatePercentile(results, 50);
  const p10 = calculatePercentile(results, 10);
  const p25 = calculatePercentile(results, 25);
  const p75 = calculatePercentile(results, 75);
  const p90 = calculatePercentile(results, 90);
  const min = results[0];
  const max = results[results.length - 1];
  
  // Calculate success probability (if target corpus is provided)
  // Success = final corpus > 0 (didn't run out of money)
  const successCount = results.filter(r => r > 0).length;
  const successProbability = successCount / results.length;
  
  return {
    simulations: numSimulations,
    returnModel,
    expectedReturn: expectedReturnDecimal,
    volatility: volatilityDecimal,
    seed: seed !== undefined && seed !== null ? seed : undefined,
    stats: {
      meanCorpus: Math.round(mean),
      medianCorpus: Math.round(median),
      percentile10: Math.round(p10),
      percentile25: Math.round(p25),
      percentile75: Math.round(p75),
      percentile90: Math.round(p90),
      minCorpus: Math.round(min),
      maxCorpus: Math.round(max),
      successProbability: Math.round(successProbability * 10000) / 100 // percentage with 2 decimals
    }
  };
}

module.exports = {
  runMonteCarloProjection,
  // Export internal functions for testing
  createSeededRandom,
  boxMuller,
  sampleAnnualReturn,
  clampReturn,
  calculatePercentile
};
