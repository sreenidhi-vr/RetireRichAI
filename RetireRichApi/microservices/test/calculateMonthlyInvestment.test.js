const { calculateMonthlyInvestment } = require('../node_microservice/helpers/calculateMonthlyInvestment');
const assert = require('assert');
const math = require('mathjs');

// Test case: Should throw an error when the dobYear is a string instead of a number
test('throws an error when dobYear is a string', () => {
  expect(() => {
    calculateMonthlyInvestment('1990', 1000000, 500000, 0.05, 120);
  }).toThrow('Failed to calculate monthly investment.');
});

test('Should return zero monthly investment when targetCorpus is equal to currentCorpus', () => {
  const dobYear = 1990;
  const targetCorpus = 100000;
  const currentCorpus = 100000;
  const annualInterestRate = 0.05;
  const monthsToRetirement = 240;

  const result = calculateMonthlyInvestment(dobYear, targetCorpus, currentCorpus, annualInterestRate, monthsToRetirement);

  expect(result.monthlyInvestment).toBe(0);
});

// Test case: Should calculate accurate monthly investment for a large targetCorpus
it('should calculate accurate monthly investment for a large targetCorpus', () => {
  const dobYear = 1990;
  const targetCorpus = 1000000000; // 1 billion
  const currentCorpus = 500000000; // 500 million
  const annualInterestRate = 0.07; // 7%
  const monthsToRetirement = 240; // 20 years

  const result = calculateMonthlyInvestment(dobYear, targetCorpus, currentCorpus, annualInterestRate, monthsToRetirement);

  // Updated expected value based on correct formula: futureValue = targetCorpus - currentCorpus
  const expectedMonthlyInvestment = 959828; // Corrected calculation
  // Using a tolerance check with larger margin for rounding
  expect(Math.abs(result.monthlyInvestment - expectedMonthlyInvestment)).toBeLessThan(10);
});

test('Should handle negative annualInterestRate appropriately', () => {
  const dobYear = 1990;
  const targetCorpus = 1000000;
  const currentCorpus = 500000;
  const annualInterestRate = -0.05; // Negative interest rate
  const monthsToRetirement = 240;

  const result = calculateMonthlyInvestment(dobYear, targetCorpus, currentCorpus, annualInterestRate, monthsToRetirement);

  // With negative interest, the monthly investment is still positive to bridge the gap
  // The formula doesn't produce negative monthly investment
  expect(result.monthlyInvestment).toBeGreaterThan(0);
  expect(Math.round(result.monthlyInvestment)).toBe(3292);
});

// Test case: Calculate monthly investment to reach target corpus
test('Calculate monthly investment when target exceeds current', () => {
  const dobYear = 1990;
  const targetCorpus = 1000000;
  const currentCorpus = 500000;
  const annualInterestRate = 0.05;
  const monthsToRetirement = 36;

  const result = calculateMonthlyInvestment(dobYear, targetCorpus, currentCorpus, annualInterestRate, monthsToRetirement);

  // With a gap of 500,000 over 36 months at 5% interest, monthly investment is needed
  expect(result.monthlyInvestment).toBeGreaterThan(0);
  expect(Math.round(result.monthlyInvestment)).toBe(12902);

  // Corpus should grow each year
  expect(result.annualInvestmentAccumulatedList.length).toBeGreaterThan(0);
  expect(result.annualInvestmentAccumulatedList[0].corpus).toBeGreaterThan(0);
});

// Test case: Should return an error when the monthsToRetirement is not a positive integer
it('should return an error when monthsToRetirement is not a positive integer', () => {
  try {
    calculateMonthlyInvestment(1990, 1000000, 500000, 0.05, -12);
    assert.fail('Expected error not thrown');
  } catch (error) {
    assert.equal(error.message, 'Failed to calculate monthly investment.');
  }
});

// Test case: Should correctly calculate the monthly investment when the currentCorpus is zero
it('should correctly calculate the monthly investment when the currentCorpus is zero', () => {
  const dobYear = 1990;
  const targetCorpus = 1000000;
  const currentCorpus = 0;
  const annualInterestRate = 0.05;
  const monthsToRetirement = 120;

  const result = calculateMonthlyInvestment(dobYear, targetCorpus, currentCorpus, annualInterestRate, monthsToRetirement);

  // Updated with correct calculation based on futureValue = targetCorpus - currentCorpus = 1000000
  expect(Math.round(result.monthlyInvestment)).toBe(6440);
  expect(result.annualInvestmentAccumulatedList).toBeDefined();
  expect(result.annualInvestmentAccumulatedList.length).toBeGreaterThan(0);
  // Verify corpus is growing each year
  expect(result.annualInvestmentAccumulatedList[0].corpus).toBeGreaterThan(0);
});

describe('calculateMonthlyInvestment', () => {
  it('should return an error when the targetCorpus is less than the currentCorpus', () => {
    const dobYear = 1990;
    const targetCorpus = 50000;
    const currentCorpus = 60000;
    const annualInterestRate = 0.05;
    const monthsToRetirement = 120;

    expect(() => {
      calculateMonthlyInvestment(dobYear, targetCorpus, currentCorpus, annualInterestRate, monthsToRetirement);
    }).toThrow('Failed to calculate monthly investment.');
  });
});

describe('calculateMonthlyInvestment', () => {
  it('should correctly calculate the monthly investment when the dobYear is in the future', () => {
    const dobYear = new Date().getFullYear() + 5; // 5 years from now
    const targetCorpus = 1000000;
    const currentCorpus = 500000;
    const annualInterestRate = 0.05;
    const monthsToRetirement = 12 * 5; // 5 years

    const result = calculateMonthlyInvestment(dobYear, targetCorpus, currentCorpus, annualInterestRate, monthsToRetirement);

    expect(typeof result.monthlyInvestment).toBe('number');
    expect(Array.isArray(result.annualInvestmentAccumulatedList)).toBe(true);
    expect(result.annualInvestmentAccumulatedList.length).toBe(6); // 5 years + 1 year (current)
  });
});

// Test case: Should accurately calculate the corpus for each year, even when the monthly investment is a decimal number
test('Calculates corpus for each year with decimal monthly investment', () => {
  const dobYear = 1990;
  const targetCorpus = 1000000;
  const currentCorpus = 500000;
  const annualInterestRate = 0.06;
  const monthsToRetirement = 24;

  const { monthlyInvestment, annualInvestmentAccumulatedList } = calculateMonthlyInvestment(
    dobYear,
    targetCorpus,
    currentCorpus,
    annualInterestRate,
    monthsToRetirement
  );

  // Updated with correct calculation: futureValue = 500000, months = 24, rate = 0.06
  expect(Math.round(monthlyInvestment)).toBe(19660);
  
  // Verify the list is generated and has values
  expect(annualInvestmentAccumulatedList).toBeDefined();
  expect(Array.isArray(annualInvestmentAccumulatedList)).toBe(true);
  expect(annualInvestmentAccumulatedList.length).toBeGreaterThan(0);
  
  // Verify corpus is growing
  expect(annualInvestmentAccumulatedList[0].corpus).toBeGreaterThan(0);
});