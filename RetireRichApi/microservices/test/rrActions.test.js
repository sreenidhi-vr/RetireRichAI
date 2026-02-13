// rrActions.test.js - Tests for ChatGPT Actions API

// Set test-specific environment variables BEFORE requiring app
process.env.RETIRERICH_API_KEY = 'test-api-key-12345';

const request = require('supertest');

// Mock the entitlementService before requiring app to avoid MongoDB connection issues
jest.mock('../node_microservice/rr_actions/services/entitlementService', () => {
  const originalModule = jest.requireActual('../node_microservice/rr_actions/services/entitlementService');
  
  return {
    ...originalModule,
    getEntitlementStatus: jest.fn(),
    checkAdvancedAccess: jest.fn(),
    closeConnection: jest.fn().mockResolvedValue(undefined)
  };
});

const app = require('../app');
const entitlementService = require('../node_microservice/rr_actions/services/entitlementService');
const logger = require('../node_microservice/helpers/logger');

const API_KEY = 'test-api-key-12345';
const BASE_URL = '/v1/rr';

describe('RR Actions API - Authentication', () => {
  test('should return 401 without API key', async () => {
    const response = await request(app)
      .get(`${BASE_URL}/health`);

    expect(response.status).toBe(401);
    expect(response.body.status).toBe('DENIED');
    expect(response.body.messages[0]).toContain('Unauthorized');
  });

  test('should return 401 with invalid API key', async () => {
    const response = await request(app)
      .get(`${BASE_URL}/health`)
      .set('x-api-key', 'invalid-key');

    expect(response.status).toBe(401);
    expect(response.body.status).toBe('DENIED');
    expect(response.body.messages[0]).toContain('Invalid API key');
  });
});

describe('RR Actions API - Health Check', () => {
  test('should return OK with service info', async () => {
    const response = await request(app)
      .get(`${BASE_URL}/health`)
      .set('x-api-key', API_KEY);

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    expect(response.body.data.service).toBe('RetireRich Actions API');
    expect(response.body.data.version).toBe('1.0.0');
    expect(response.body.data.uptime).toBeGreaterThanOrEqual(0);
    expect(response.body.disclaimer).toContain('Educational estimate');
  });
});

describe('RR Actions API - Eligibility Check', () => {
  test('should return NEEDS_INPUT when age is missing', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/eligibility/check`)
      .set('x-api-key', API_KEY)
      .send({ currency: 'INR' });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('NEEDS_INPUT');
    expect(response.body.missingFields).toContain('age');
  });

  test('should return NEEDS_INPUT when currency is missing', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/eligibility/check`)
      .set('x-api-key', API_KEY)
      .send({ age: 35 });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('NEEDS_INPUT');
    expect(response.body.missingFields).toContain('currency');
  });

  test('should return DENIED for age 17 (below minimum)', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/eligibility/check`)
      .set('x-api-key', API_KEY)
      .send({ age: 17, currency: 'INR' });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('DENIED');
    expect(response.body.messages[0]).toContain('ages 18-60 only');
    expect(response.body.messages[0]).toContain('17');
  });

  test('should return DENIED for age 61 (above maximum)', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/eligibility/check`)
      .set('x-api-key', API_KEY)
      .send({ age: 61, currency: 'INR' });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('DENIED');
    expect(response.body.messages[0]).toContain('ages 18-60 only');
    expect(response.body.messages[0]).toContain('61');
  });

  test('should return DENIED for currency USD', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/eligibility/check`)
      .set('x-api-key', API_KEY)
      .send({ age: 35, currency: 'USD' });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('DENIED');
    expect(response.body.messages[0]).toContain('INR');
    expect(response.body.messages[0]).toContain('supported');
  });

  test('should return OK for eligible user (age 35, INR)', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/eligibility/check`)
      .set('x-api-key', API_KEY)
      .send({ age: 35, currency: 'INR' });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    expect(response.body.data.eligible).toBe(true);
    expect(response.body.data.age).toBe(35);
    expect(response.body.data.currency).toBe('INR');
  });

  test('should return OK for age 18 (minimum boundary)', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/eligibility/check`)
      .set('x-api-key', API_KEY)
      .send({ age: 18, currency: 'INR' });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    expect(response.body.data.eligible).toBe(true);
  });

  test('should return OK for age 60 (maximum boundary)', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/eligibility/check`)
      .set('x-api-key', API_KEY)
      .send({ age: 60, currency: 'INR' });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    expect(response.body.data.eligible).toBe(true);
  });
});

describe('RR Actions API - PII Sanitization', () => {
  test('should strip PAN and return warning', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/eligibility/check`)
      .set('x-api-key', API_KEY)
      .send({ 
        age: 35, 
        currency: 'INR',
        pan: 'ABCDE1234F'
      });

    expect(response.status).toBe(200);
    expect(response.body.warnings.length).toBeGreaterThan(0);
    expect(response.body.warnings[0]).toContain('pan');
    expect(response.body.warnings[0]).toContain('removed');
  });

  test('should strip aadhaar and return warning', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/eligibility/check`)
      .set('x-api-key', API_KEY)
      .send({ 
        age: 35, 
        currency: 'INR',
        aadhaar: '123456789012'
      });

    expect(response.status).toBe(200);
    expect(response.body.warnings.length).toBeGreaterThan(0);
    expect(response.body.warnings[0]).toContain('aadhaar');
  });

  test('should strip multiple PII fields', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/eligibility/check`)
      .set('x-api-key', API_KEY)
      .send({ 
        age: 35, 
        currency: 'INR',
        pan: 'ABCDE1234F',
        email: 'test@example.com',
        phone: '9876543210'
      });

    expect(response.status).toBe(200);
    expect(response.body.warnings.length).toBe(3);
  });
});

describe('RR Actions API - Retirement Projection', () => {
  test('should return NEEDS_INPUT when age is missing', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/retirement/projection`)
      .set('x-api-key', API_KEY)
      .send({ 
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        currency: 'INR'
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('NEEDS_INPUT');
    expect(response.body.missingFields).toContain('age');
  });

  test('should return NEEDS_INPUT when retirementAge is missing', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/retirement/projection`)
      .set('x-api-key', API_KEY)
      .send({ 
        age: 35,
        monthlyExpensesINR: 50000,
        currency: 'INR'
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('NEEDS_INPUT');
    expect(response.body.missingFields).toContain('retirementAge');
  });

  test('should return NEEDS_INPUT when monthlyExpensesINR is missing', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/retirement/projection`)
      .set('x-api-key', API_KEY)
      .send({ 
        age: 35,
        retirementAge: 60,
        currency: 'INR'
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('NEEDS_INPUT');
    expect(response.body.missingFields).toContain('monthlyExpensesINR');
  });

  test('should calculate projection successfully', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/retirement/projection`)
      .set('x-api-key', API_KEY)
      .send({ 
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        currency: 'INR',
        currentCorpusINR: 500000,
        monthlyContributionINR: 15000
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    expect(response.body.data.inputs).toBeDefined();
    expect(response.body.data.projection).toBeDefined();
    expect(response.body.data.projection.yearsToRetirement).toBe(25);
    expect(response.body.data.projection.totalRetirementCorpusNeededINR).toBeGreaterThan(0);
    expect(response.body.data.projection.readinessPercentage).toBeGreaterThanOrEqual(0);
    expect(response.body.data.projection.readinessPercentage).toBeLessThanOrEqual(100);
  });

  test('should use default values for optional parameters', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/retirement/projection`)
      .set('x-api-key', API_KEY)
      .send({ 
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        currency: 'INR'
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    expect(response.body.data.assumptions.inflationPct).toBe(6);
    expect(response.body.data.assumptions.preRetReturnPct).toBe(10);
    expect(response.body.data.assumptions.postRetReturnPct).toBe(7);
    expect(response.body.data.inputs.lifeExpectancyAge).toBe(85);
  });

  test('should return DENIED for age outside range', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/retirement/projection`)
      .set('x-api-key', API_KEY)
      .send({ 
        age: 65,
        retirementAge: 70,
        monthlyExpensesINR: 50000,
        currency: 'INR'
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('DENIED');
  });

  test('should return DENIED for non-INR currency', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/retirement/projection`)
      .set('x-api-key', API_KEY)
      .send({ 
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        currency: 'USD'
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('DENIED');
  });
});

describe('RR Actions API - Retirement Optimization', () => {
  test('should return NEEDS_INPUT when targetCorpusINR is missing', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/retirement/optimize`)
      .set('x-api-key', API_KEY)
      .send({ 
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        currency: 'INR'
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('NEEDS_INPUT');
    expect(response.body.missingFields).toContain('targetCorpusINR');
  });

  test('should calculate optimization successfully', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/retirement/optimize`)
      .set('x-api-key', API_KEY)
      .send({ 
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        targetCorpusINR: 30000000,
        currency: 'INR',
        currentCorpusINR: 500000
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    expect(response.body.data.inputs).toBeDefined();
    expect(response.body.data.optimization).toBeDefined();
    expect(response.body.data.optimization.yearsToRetirement).toBe(25);
    expect(response.body.data.optimization.monthlyInvestmentNeededINR).toBeGreaterThanOrEqual(0);
    expect(response.body.data.optimization.investmentOptionsAtDifferentReturns).toHaveLength(4);
  });

  test('should provide investment options at different return rates', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/retirement/optimize`)
      .set('x-api-key', API_KEY)
      .send({ 
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        targetCorpusINR: 30000000,
        currency: 'INR',
        currentCorpusINR: 500000
      });

    expect(response.status).toBe(200);
    const options = response.body.data.optimization.investmentOptionsAtDifferentReturns;
    expect(options[0].returnRatePct).toBe(8);
    expect(options[1].returnRatePct).toBe(10);
    expect(options[2].returnRatePct).toBe(12);
    expect(options[3].returnRatePct).toBe(14);
    
    // Higher return rates should require lower monthly investments
    expect(options[0].monthlyInvestmentNeededINR).toBeGreaterThan(options[3].monthlyInvestmentNeededINR);
  });
});

describe('RR Actions API - Response Envelope', () => {
  test('all responses should have standard envelope structure', async () => {
    const response = await request(app)
      .get(`${BASE_URL}/health`)
      .set('x-api-key', API_KEY);

    expect(response.body).toHaveProperty('status');
    expect(response.body).toHaveProperty('missingFields');
    expect(response.body).toHaveProperty('messages');
    expect(response.body).toHaveProperty('warnings');
    expect(response.body).toHaveProperty('disclaimer');
    expect(response.body).toHaveProperty('data');
    expect(response.body.disclaimer).toContain('Educational estimate');
    expect(response.body.disclaimer).toContain('SEBI');
  });
});

describe('RR Actions API - Entitlements Status (Phase 2)', () => {
  // Increase timeout for database operations
  jest.setTimeout(45000);

  // Clean up MongoDB connections after all tests in this suite
  afterAll(async () => {
    try {
      // Close MongoDB connections
      await closeConnection();
      // Allow time for cleanup to complete
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  });

  test('should return NEEDS_INPUT when userId is missing', async () => {
    const response = await request(app)
      .get(`${BASE_URL}/entitlements/status`)
      .set('x-api-key', API_KEY);

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('NEEDS_INPUT');
    expect(response.body.missingFields).toContain('userId');
  });

  test('should create trial for new user', async () => {
    const testUserId = `test_user_${Date.now()}`;
    const now = new Date();
    const trialEndsAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    // Mock the entitlement service to return new trial data
    entitlementService.getEntitlementStatus.mockResolvedValue({
      userId: testUserId,
      tier: 'ADVANCED',
      hasAdvancedAccess: true,
      subscriptionStatus: 'NONE',
      isNewTrial: true,
      trialStartedAt: now,
      trialEndsAt: trialEndsAt,
      trialDaysRemaining: 30
    });
    
    const response = await request(app)
      .get(`${BASE_URL}/entitlements/status?userId=${testUserId}`)
      .set('x-api-key', API_KEY);

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    expect(response.body.data.userId).toBe(testUserId);
    expect(response.body.data.tier).toBe('ADVANCED');
    expect(response.body.data.hasAdvancedAccess).toBe(true);
    expect(response.body.data.subscriptionStatus).toBe('NONE');
    expect(response.body.data.isNewTrial).toBe(true); // Should indicate new trial was created
    expect(response.body.data.trialStartedAt).toBeDefined();
    expect(response.body.data.trialEndsAt).toBeDefined();
    expect(response.body.data.trialDaysRemaining).toBeGreaterThan(0);
    expect(response.body.data.trialDaysRemaining).toBeLessThanOrEqual(30);
  }, 45000); // 45 second timeout for this test

  test('should return existing trial for returning user', async () => {
    const testUserId = `test_returning_${Date.now()}`;
    const now = new Date();
    const trialEndsAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    // First call - mock returns new trial
    entitlementService.getEntitlementStatus.mockResolvedValueOnce({
      userId: testUserId,
      tier: 'ADVANCED',
      hasAdvancedAccess: true,
      subscriptionStatus: 'NONE',
      isNewTrial: true,
      trialStartedAt: now,
      trialEndsAt: trialEndsAt,
      trialDaysRemaining: 30
    });
    
    const firstResponse = await request(app)
      .get(`${BASE_URL}/entitlements/status?userId=${testUserId}`)
      .set('x-api-key', API_KEY);

    expect(firstResponse.status).toBe(200);
    expect(firstResponse.body.data.isNewTrial).toBe(true);
    
    // Second call - mock returns existing trial (no isNewTrial flag)
    entitlementService.getEntitlementStatus.mockResolvedValueOnce({
      userId: testUserId,
      tier: 'ADVANCED',
      hasAdvancedAccess: true,
      subscriptionStatus: 'NONE',
      trialStartedAt: now,
      trialEndsAt: trialEndsAt,
      trialDaysRemaining: 30
    });
    
    const secondResponse = await request(app)
      .get(`${BASE_URL}/entitlements/status?userId=${testUserId}`)
      .set('x-api-key', API_KEY);

    expect(secondResponse.status).toBe(200);
    expect(secondResponse.body.data.userId).toBe(testUserId);
    expect(secondResponse.body.data.hasAdvancedAccess).toBe(true);
    expect(secondResponse.body.data.isNewTrial).toBeUndefined(); // Not a new trial anymore
  }, 45000); // 45 second timeout for this test
});

describe('RR Actions API - Goals Planning (Phase 2)', () => {
  // Increase timeout for database operations
  jest.setTimeout(45000);

  // Clean up MongoDB connections after all tests in this suite
  afterAll(async () => {
    try {
      // Close MongoDB connections
      await closeConnection();
      // Allow time for cleanup to complete
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  });

  test('should return NEEDS_INPUT when userId is missing', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/goals/plan`)
      .set('x-api-key', API_KEY)
      .send({
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        currency: 'INR',
        goals: [
          { name: 'Test goal', amountTodayINR: 1000000, targetYear: 2030 }
        ]
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('NEEDS_INPUT');
    expect(response.body.missingFields).toContain('userId');
  });

  test('should return NEEDS_INPUT when goals are missing', async () => {
    const response = await request(app)
      .post(`${BASE_URL}/goals/plan`)
      .set('x-api-key', API_KEY)
      .send({
        userId: 'test_user_goals',
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        currency: 'INR'
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('NEEDS_INPUT');
    expect(response.body.missingFields).toContain('goals');
  });

  test('should create trial and calculate goals plan for first-time user', async () => {
    const testUserId = `test_goals_new_${Date.now()}`;
    const currentYear = new Date().getFullYear();
    
    const response = await request(app)
      .post(`${BASE_URL}/goals/plan`)
      .set('x-api-key', API_KEY)
      .send({
        userId: testUserId,
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        currency: 'INR',
        currentCorpusINR: 500000,
        monthlyContributionINR: 15000,
        goals: [
          { name: 'Child education', amountTodayINR: 2000000, targetYear: currentYear + 10 },
          { name: 'House purchase', amountTodayINR: 3000000, targetYear: currentYear + 5 }
        ]
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    expect(response.body.data.inputs).toBeDefined();
    expect(response.body.data.inputs.numberOfGoals).toBe(2);
    expect(response.body.data.goals).toBeDefined();
    expect(response.body.data.goals.inflatedGoals).toHaveLength(2);
    expect(response.body.data.goals.goalInflationRate).toBe('10%');
    expect(response.body.data.goals.totalGoalsFutureValueINR).toBeGreaterThan(0);
    expect(response.body.data.projection).toBeDefined();
    expect(response.body.data.projection.totalGoalsAmountINR).toBeGreaterThan(0);
    expect(response.body.data.simplificationNote).toContain('10%');
    
    // Check trial info
    expect(response.body.data.trialInfo).toBeDefined();
    expect(response.body.data.trialInfo.isNewTrial).toBe(true);
    expect(response.body.data.trialInfo.trialEndsAt).toBeDefined();
  }, 45000); // 45 second timeout for database operations

  test('should correctly inflate goals at 10% per year', async () => {
    const testUserId = `test_inflation_${Date.now()}`;
    const currentYear = new Date().getFullYear();
    const targetYear = currentYear + 10;
    const amountToday = 1000000;
    
    const response = await request(app)
      .post(`${BASE_URL}/goals/plan`)
      .set('x-api-key', API_KEY)
      .send({
        userId: testUserId,
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        currency: 'INR',
        goals: [
          { name: 'Test goal', amountTodayINR: amountToday, targetYear: targetYear }
        ]
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    
    const inflatedGoal = response.body.data.goals.inflatedGoals[0];
    expect(inflatedGoal.name).toBe('Test goal');
    expect(inflatedGoal.amountTodayINR).toBe(amountToday);
    expect(inflatedGoal.targetYear).toBe(targetYear);
    expect(inflatedGoal.yearsToGoal).toBe(10);
    
    // Calculate expected future value: 1000000 * (1.10)^10 = 2593742
    const expectedFutureValue = Math.round(amountToday * Math.pow(1.10, 10));
    expect(inflatedGoal.futureValueINR).toBeCloseTo(expectedFutureValue, -2); // Within 100
  }, 45000); // 45 second timeout for database operations

  test('should return DENIED for goal with target year in the past', async () => {
    const testUserId = `test_past_year_${Date.now()}`;
    const currentYear = new Date().getFullYear();
    
    const response = await request(app)
      .post(`${BASE_URL}/goals/plan`)
      .set('x-api-key', API_KEY)
      .send({
        userId: testUserId,
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        currency: 'INR',
        goals: [
          { name: 'Past goal', amountTodayINR: 1000000, targetYear: currentYear - 1 }
        ]
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('DENIED');
    expect(response.body.messages[0]).toContain('past');
  }, 45000); // 45 second timeout for database operations

  test('should add goals to retirement corpus requirement', async () => {
    const testUserId = `test_corpus_${Date.now()}`;
    const currentYear = new Date().getFullYear();
    
    const response = await request(app)
      .post(`${BASE_URL}/goals/plan`)
      .set('x-api-key', API_KEY)
      .send({
        userId: testUserId,
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        currency: 'INR',
        currentCorpusINR: 0,
        monthlyContributionINR: 0,
        goals: [
          { name: 'Goal 1', amountTodayINR: 1000000, targetYear: currentYear + 5 }
        ]
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    
    const baseCorpus = response.body.data.projection.baseRetirementCorpusINR;
    const goalsAmount = response.body.data.projection.totalGoalsAmountINR;
    const totalCorpus = response.body.data.projection.totalRetirementCorpusNeededINR;
    
    expect(totalCorpus).toBe(baseCorpus + goalsAmount);
  }, 45000); // 45 second timeout for database operations

  test('should strip PII fields and return warning', async () => {
    const testUserId = `test_pii_${Date.now()}`;
    const currentYear = new Date().getFullYear();
    
    const response = await request(app)
      .post(`${BASE_URL}/goals/plan`)
      .set('x-api-key', API_KEY)
      .send({
        userId: testUserId,
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        currency: 'INR',
        pan: 'ABCDE1234F',
        email: 'test@example.com',
        goals: [
          { name: 'Test goal', amountTodayINR: 1000000, targetYear: currentYear + 5 }
        ]
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    expect(response.body.warnings.length).toBeGreaterThan(0);
    expect(response.body.warnings.some(w => w.includes('pan'))).toBe(true);
    expect(response.body.warnings.some(w => w.includes('email'))).toBe(true);
  }, 45000); // 45 second timeout for database operations

  test('should return DENIED for age outside range', async () => {
    const testUserId = `test_age_denied_${Date.now()}`;
    const currentYear = new Date().getFullYear();
    
    const response = await request(app)
      .post(`${BASE_URL}/goals/plan`)
      .set('x-api-key', API_KEY)
      .send({
        userId: testUserId,
        age: 65,
        retirementAge: 70,
        monthlyExpensesINR: 50000,
        currency: 'INR',
        goals: [
          { name: 'Test goal', amountTodayINR: 1000000, targetYear: currentYear + 5 }
        ]
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('DENIED');
    expect(response.body.messages[0]).toContain('ages 18-60');
  }, 45000); // 45 second timeout for database operations

  test('should return DENIED for non-INR currency', async () => {
    const testUserId = `test_currency_${Date.now()}`;
    const currentYear = new Date().getFullYear();
    
    const response = await request(app)
      .post(`${BASE_URL}/goals/plan`)
      .set('x-api-key', API_KEY)
      .send({
        userId: testUserId,
        age: 35,
        retirementAge: 60,
        monthlyExpensesINR: 50000,
        currency: 'USD',
        goals: [
          { name: 'Test goal', amountTodayINR: 1000000, targetYear: currentYear + 5 }
        ]
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('DENIED');
    expect(response.body.messages[0]).toContain('INR');
  }, 45000); // 45 second timeout for database operations
});
