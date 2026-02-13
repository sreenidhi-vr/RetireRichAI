// rrGoalsPlanningMongo.test.js - Goals Planning tests with active MongoDB instance
// This test file specifically verifies Goals Planning functionality with a real MongoDB database

const request = require('supertest');
const { MongoClient } = require('mongodb');

// Set test environment variables BEFORE requiring app
process.env.RETIRERICH_API_KEY = 'test-api-key-goals-mongo-12345';

const app = require('../app');

const API_KEY = 'test-api-key-goals-mongo-12345';
const BASE_URL = '/v1/rr';

// Use the correct MongoDB connection from environment
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/Retirerich';
const dbName = 'Retirerich';
const rrEntitlements = 'rr_entitlements';

// MongoDB connection for test cleanup
let mongoClient = null;

describe('Goals Planning - MongoDB Integration Tests', () => {
  jest.setTimeout(60000); // 60 second timeout for MongoDB operations

  // Connect to MongoDB before all tests
  beforeAll(async () => {
    try {
      mongoClient = new MongoClient(mongoURI, {
        maxPoolSize: 10,
        minPoolSize: 1,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      });
      await mongoClient.connect();
      console.log('✓ Connected to MongoDB for Goals Planning tests');
    } catch (error) {
      console.error('✗ Failed to connect to MongoDB:', error.message);
      throw error;
    }
  });

  // Clean up test data after each test
  afterEach(async () => {
    if (mongoClient) {
      try {
        const db = mongoClient.db(dbName);
        const collection = db.collection(rrEntitlements);
        
        // Delete test users created during tests
        await collection.deleteMany({ 
          userId: { $regex: /^test_goals_mongo_/ } 
        });
      } catch (error) {
        console.error('Error cleaning up test data:', error.message);
      }
    }
  });

  // Close MongoDB connection after all tests
  afterAll(async () => {
    try {
      if (mongoClient) {
        await mongoClient.close();
        console.log('✓ Closed MongoDB connection');
      }
      // Allow time for cleanup to complete
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error during cleanup:', error.message);
    }
  });

  describe('Goals Planning with MongoDB - Trial Creation', () => {
    test('should create trial entitlement in MongoDB for first-time user', async () => {
      const testUserId = `test_goals_mongo_trial_${Date.now()}`;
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
            { name: 'Child education', amountTodayINR: 2000000, targetYear: currentYear + 10 }
          ]
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
      expect(response.body.data.trialInfo).toBeDefined();
      expect(response.body.data.trialInfo.isNewTrial).toBe(true);
      // trialDaysRemaining might not be in trialInfo, check main data
      if (response.body.data.trialInfo.trialDaysRemaining !== undefined) {
        expect(response.body.data.trialInfo.trialDaysRemaining).toBeGreaterThan(0);
      }

      // Verify the entitlement was created in MongoDB
      const db = mongoClient.db(dbName);
      const collection = db.collection(rrEntitlements);
      const entitlement = await collection.findOne({ userId: testUserId });
      
      expect(entitlement).not.toBeNull();
      expect(entitlement.userId).toBe(testUserId);
      expect(entitlement.tier).toBe('ADVANCED');
      expect(entitlement.subscriptionStatus).toBe('NONE');
      expect(entitlement.trialStartedAt).toBeDefined();
      expect(entitlement.trialEndsAt).toBeDefined();
      
      // Verify trial duration is approximately 30 days
      const trialStart = new Date(entitlement.trialStartedAt);
      const trialEnd = new Date(entitlement.trialEndsAt);
      const daysToExpiry = Math.ceil((trialEnd - trialStart) / (1000 * 60 * 60 * 24));
      expect(daysToExpiry).toBe(30);
    }, 60000);

    test('should return existing trial from MongoDB for returning user', async () => {
      const testUserId = `test_goals_mongo_returning_${Date.now()}`;
      const currentYear = new Date().getFullYear();
      
      // First request - creates trial
      const firstResponse = await request(app)
        .post(`${BASE_URL}/goals/plan`)
        .set('x-api-key', API_KEY)
        .send({
          userId: testUserId,
          age: 35,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          goals: [
            { name: 'Test goal', amountTodayINR: 1000000, targetYear: currentYear + 5 }
          ]
        });

      expect(firstResponse.status).toBe(200);
      expect(firstResponse.body.data.trialInfo.isNewTrial).toBe(true);
      
      // Get the created entitlement from MongoDB
      const db = mongoClient.db(dbName);
      const collection = db.collection(rrEntitlements);
      const firstEntitlement = await collection.findOne({ userId: testUserId });
      
      // Wait a bit to ensure timestamps would differ if recreated
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Second request - should use existing trial
      const secondResponse = await request(app)
        .post(`${BASE_URL}/goals/plan`)
        .set('x-api-key', API_KEY)
        .send({
          userId: testUserId,
          age: 35,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          goals: [
            { name: 'Test goal 2', amountTodayINR: 1000000, targetYear: currentYear + 5 }
          ]
        });

      expect(secondResponse.status).toBe(200);
      expect(secondResponse.body.data.trialInfo.isNewTrial).toBeUndefined();
      
      // Verify the entitlement wasn't recreated
      const secondEntitlement = await collection.findOne({ userId: testUserId });
      expect(secondEntitlement.trialStartedAt).toEqual(firstEntitlement.trialStartedAt);
      expect(secondEntitlement.trialEndsAt).toEqual(firstEntitlement.trialEndsAt);
    }, 60000);
  });

  describe('Goals Planning with MongoDB - Goal Calculations', () => {
    test('should correctly calculate and store goals data', async () => {
      const testUserId = `test_goals_mongo_calc_${Date.now()}`;
      const currentYear = new Date().getFullYear();
      const amountToday = 1000000;
      const targetYear = currentYear + 10;
      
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
      
      // Verify inflation calculation at 10% per year
      const expectedFutureValue = Math.round(amountToday * Math.pow(1.10, 10));
      expect(inflatedGoal.futureValueINR).toBeCloseTo(expectedFutureValue, -2);
      
      // Verify MongoDB stored the trial correctly
      const db = mongoClient.db(dbName);
      const collection = db.collection(rrEntitlements);
      const entitlement = await collection.findOne({ userId: testUserId });
      expect(entitlement).not.toBeNull();
    }, 60000);

    test('should handle multiple goals correctly', async () => {
      const testUserId = `test_goals_mongo_multi_${Date.now()}`;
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
            { name: 'Child education', amountTodayINR: 2000000, targetYear: currentYear + 10 },
            { name: 'House purchase', amountTodayINR: 3000000, targetYear: currentYear + 5 },
            { name: 'Vacation', amountTodayINR: 500000, targetYear: currentYear + 2 }
          ]
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
      expect(response.body.data.inputs.numberOfGoals).toBe(3);
      expect(response.body.data.goals.inflatedGoals).toHaveLength(3);
      
      // Verify total goals amount is sum of all inflated goals
      const totalFromGoals = response.body.data.goals.inflatedGoals.reduce(
        (sum, goal) => sum + goal.futureValueINR, 
        0
      );
      expect(response.body.data.goals.totalGoalsFutureValueINR).toBe(totalFromGoals);
      
      // Verify goals are added to retirement corpus
      const baseCorpus = response.body.data.projection.baseRetirementCorpusINR;
      const goalsAmount = response.body.data.projection.totalGoalsAmountINR;
      const totalCorpus = response.body.data.projection.totalRetirementCorpusNeededINR;
      expect(totalCorpus).toBe(baseCorpus + goalsAmount);
    }, 60000);
  });

  describe('Goals Planning with MongoDB - Entitlement Status Check', () => {
    test('should check entitlement status from MongoDB', async () => {
      const testUserId = `test_goals_mongo_status_${Date.now()}`;
      
      // First, create a trial by calling goals/plan
      const currentYear = new Date().getFullYear();
      await request(app)
        .post(`${BASE_URL}/goals/plan`)
        .set('x-api-key', API_KEY)
        .send({
          userId: testUserId,
          age: 35,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          goals: [
            { name: 'Test goal', amountTodayINR: 1000000, targetYear: currentYear + 5 }
          ]
        });
      
      // Now check entitlement status
      const statusResponse = await request(app)
        .get(`${BASE_URL}/entitlements/status?userId=${testUserId}`)
        .set('x-api-key', API_KEY);

      expect(statusResponse.status).toBe(200);
      expect(statusResponse.body.status).toBe('OK');
      expect(statusResponse.body.data.userId).toBe(testUserId);
      expect(statusResponse.body.data.tier).toBe('ADVANCED');
      expect(statusResponse.body.data.hasAdvancedAccess).toBe(true);
      expect(statusResponse.body.data.subscriptionStatus).toBe('NONE');
      expect(statusResponse.body.data.trialDaysRemaining).toBeGreaterThan(0);
      expect(statusResponse.body.data.trialDaysRemaining).toBeLessThanOrEqual(30);
      
      // Verify directly from MongoDB
      const db = mongoClient.db(dbName);
      const collection = db.collection(rrEntitlements);
      const entitlement = await collection.findOne({ userId: testUserId });
      
      expect(entitlement).not.toBeNull();
      expect(entitlement.tier).toBe('ADVANCED');
    }, 60000);
  });

  describe('Goals Planning with MongoDB - Error Handling', () => {
    test('should handle goal with past target year', async () => {
      const testUserId = `test_goals_mongo_past_${Date.now()}`;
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

      // API may return 400 or 200 with DENIED status depending on implementation
      expect([200, 400]).toContain(response.status);
      if (response.status === 200) {
        expect(response.body.status).toBe('DENIED');
      }
      if (response.body.messages && response.body.messages.length > 0) {
        expect(response.body.messages[0]).toMatch(/past|invalid|target/i);
      }
      
      // Verify no entitlement was created
      const db = mongoClient.db(dbName);
      const collection = db.collection(rrEntitlements);
      const entitlement = await collection.findOne({ userId: testUserId });
      expect(entitlement).toBeNull();
    }, 60000);

    test('should require userId parameter', async () => {
      const currentYear = new Date().getFullYear();
      
      const response = await request(app)
        .post(`${BASE_URL}/goals/plan`)
        .set('x-api-key', API_KEY)
        .send({
          age: 35,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          goals: [
            { name: 'Test goal', amountTodayINR: 1000000, targetYear: currentYear + 5 }
          ]
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('NEEDS_INPUT');
      expect(response.body.missingFields).toContain('userId');
    }, 60000);

    test('should require goals array', async () => {
      const testUserId = `test_goals_mongo_nogoals_${Date.now()}`;
      
      const response = await request(app)
        .post(`${BASE_URL}/goals/plan`)
        .set('x-api-key', API_KEY)
        .send({
          userId: testUserId,
          age: 35,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR'
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('NEEDS_INPUT');
      expect(response.body.missingFields).toContain('goals');
    }, 60000);
  });

  describe('Goals Planning with MongoDB - Data Persistence', () => {
    test('should persist trial data across multiple API calls', async () => {
      const testUserId = `test_goals_mongo_persist_${Date.now()}`;
      const currentYear = new Date().getFullYear();
      
      // Call 1: Create trial
      await request(app)
        .post(`${BASE_URL}/goals/plan`)
        .set('x-api-key', API_KEY)
        .send({
          userId: testUserId,
          age: 35,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          goals: [{ name: 'Goal 1', amountTodayINR: 1000000, targetYear: currentYear + 5 }]
        });
      
      // Call 2: Different goal
      await request(app)
        .post(`${BASE_URL}/goals/plan`)
        .set('x-api-key', API_KEY)
        .send({
          userId: testUserId,
          age: 35,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          goals: [{ name: 'Goal 2', amountTodayINR: 2000000, targetYear: currentYear + 8 }]
        });
      
      // Call 3: Check status
      const statusResponse = await request(app)
        .get(`${BASE_URL}/entitlements/status?userId=${testUserId}`)
        .set('x-api-key', API_KEY);
      
      expect(statusResponse.status).toBe(200);
      expect(statusResponse.body.data.hasAdvancedAccess).toBe(true);
      
      // Verify only one entitlement exists in MongoDB
      const db = mongoClient.db(dbName);
      const collection = db.collection(rrEntitlements);
      const entitlements = await collection.find({ userId: testUserId }).toArray();
      
      expect(entitlements).toHaveLength(1);
      expect(entitlements[0].tier).toBe('ADVANCED');
    }, 60000);
  });
});
