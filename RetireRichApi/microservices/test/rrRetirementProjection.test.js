// rrRetirementProjection.test.js - Tests for RR Actions retirement projection wrapper
const request = require('supertest');
const app = require('../app');
const advancedRetirementCalculatorService = require('../node_microservice/services/advancedRetirementCalculatorService');

// Mock the advanced retirement calculator service
jest.mock('../node_microservice/services/advancedRetirementCalculatorService');

// Mock environment variables (correct variable name from rrAuth.js)
process.env.RETIRERICH_API_KEY = 'test-api-key-12345';

describe('POST /v1/rr/retirement/projection - Wrapper Endpoint Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Input Validation and NEEDS_INPUT', () => {
    it('should return NEEDS_INPUT when age is missing', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR'
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('NEEDS_INPUT');
      expect(response.body.missingFields).toContain('age');
    });

    it('should return NEEDS_INPUT when retirementAge is missing', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          monthlyExpensesINR: 50000,
          currency: 'INR'
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('NEEDS_INPUT');
      expect(response.body.missingFields).toContain('retirementAge');
    });

    it('should return NEEDS_INPUT when monthlyExpensesINR is missing', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          currency: 'INR'
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('NEEDS_INPUT');
      expect(response.body.missingFields).toContain('monthlyExpensesINR');
    });

    it('should return NEEDS_INPUT when currency is missing', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('NEEDS_INPUT');
      expect(response.body.missingFields).toContain('currency');
    });

    it('should return NEEDS_INPUT with all missing required fields', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({});

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('NEEDS_INPUT');
      expect(response.body.missingFields).toEqual(
        expect.arrayContaining(['age', 'retirementAge', 'monthlyExpensesINR', 'currency'])
      );
    });
  });

  describe('Eligibility Gating - DENIED', () => {
    it('should return DENIED when age < 18', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 17,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR'
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('DENIED');
      expect(response.body.messages[0]).toContain('ages 18-60 only');
    });

    it('should return DENIED when age > 60', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 61,
          retirementAge: 65,
          monthlyExpensesINR: 50000,
          currency: 'INR'
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('DENIED');
      expect(response.body.messages[0]).toContain('ages 18-60 only');
    });

    it('should return DENIED when currency is not INR', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'USD'
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('DENIED');
      expect(response.body.messages[0]).toContain('INR currency');
    });

    it('should return DENIED when retirementAge <= age', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 30,
          monthlyExpensesINR: 50000,
          currency: 'INR'
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('DENIED');
      expect(response.body.messages[0]).toContain('greater than current age');
    });

    it('should return DENIED when lifeExpectancyAge <= retirementAge', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          lifeExpectancyAge: 60
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('DENIED');
      expect(response.body.messages[0]).toContain('greater than retirement age');
    });
  });

  describe('Happy Path - OK with Service Integration', () => {
    it('should return OK with stable response structure when all inputs valid', async () => {
      // Mock the retirementCalculatorService response
      const mockServiceResult = {
        corpusNeededForEntireRetirement: 50000000,
        totalAccumulatedCorpus: 30000000,
        additionalAmountRequiredForRetirementCorpus: 20000000,
        monthlyExpensesPostRetirement: 75000,
        canRetirePeacefully: '60%',
        canRetirePeacefullyMessage: "You're well on your way!",
        investmentRequired: {
          at08Percent: 15000,
          at10Percent: 12000,
          at11Percent: 11000,
          at12Percent: 10000,
          at14Percent: 9000
        },
        netWorth: 5000000,
        assets: {
          inflatedValues: [],
          totalAccumulatedPolicyAmountBeforeRetirement: 0,
          totalAccumulatedPolicyAmountAfterRetirement: 0,
          accumulatedCorpusWithYourInvestmentsInLiquidAssets: 30000000
        }
      };

      advancedRetirementCalculatorService.calculateAdvancedRetirement.mockResolvedValue(mockServiceResult);

      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          currentCorpusINR: 1000000,
          monthlyContributionINR: 10000
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
      
      // Verify stable response structure
      expect(response.body.data).toHaveProperty('inputs');
      expect(response.body.data).toHaveProperty('projection');
      expect(response.body.data).toHaveProperty('raw');
      
      // Verify inputs
      expect(response.body.data.inputs).toEqual({
        currentAge: 30,
        retirementAge: 60,
        lifeExpectancyAge: 85,
        monthlyExpensesINR: 50000,
        currentCorpusINR: 1000000,
        monthlyContributionINR: 10000,
        currency: 'INR'
      });
      
      // Verify stable projection fields
      expect(response.body.data.projection).toHaveProperty('yearsToRetirement');
      expect(response.body.data.projection).toHaveProperty('retirementYears');
      expect(response.body.data.projection).toHaveProperty('totalRetirementCorpusNeededINR');
      expect(response.body.data.projection).toHaveProperty('projectedCorpusAtRetirementINR');
      expect(response.body.data.projection).toHaveProperty('shortfallINR');
      expect(response.body.data.projection).toHaveProperty('surplusINR');
      expect(response.body.data.projection).toHaveProperty('monthlyExpenseAtRetirementINR');
      expect(response.body.data.projection).toHaveProperty('annualExpenseAtRetirementINR');
      expect(response.body.data.projection).toHaveProperty('readinessPercentage');
      expect(response.body.data.projection).toHaveProperty('readinessMessage');
      
      // Verify calculated values
      expect(response.body.data.projection.yearsToRetirement).toBe(30);
      expect(response.body.data.projection.retirementYears).toBe(25);
      expect(response.body.data.projection.totalRetirementCorpusNeededINR).toBe(50000000);
      expect(response.body.data.projection.projectedCorpusAtRetirementINR).toBe(30000000);
      expect(response.body.data.projection.shortfallINR).toBe(20000000);
      expect(response.body.data.projection.readinessPercentage).toBe(60);
      
      // Verify raw data is included
      expect(response.body.data.raw).toEqual(mockServiceResult);
      
      // Verify disclaimer
      expect(response.body.disclaimer).toContain('Educational estimate');
    });

    it('should handle minimal input (defaults applied)', async () => {
      const mockServiceResult = {
        corpusNeededForEntireRetirement: 40000000,
        totalAccumulatedCorpus: 0,
        additionalAmountRequiredForRetirementCorpus: 40000000,
        monthlyExpensesPostRetirement: 70000,
        canRetirePeacefully: '0%',
        canRetirePeacefullyMessage: "You're just starting out",
        investmentRequired: {
          at08Percent: 20000,
          at10Percent: 18000,
          at11Percent: 17000,
          at12Percent: 16000,
          at14Percent: 15000
        },
        netWorth: 0
      };

      advancedRetirementCalculatorService.calculateAdvancedRetirement.mockResolvedValue(mockServiceResult);

      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 25,
          retirementAge: 55,
          monthlyExpensesINR: 40000,
          currency: 'INR'
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
      expect(response.body.data.inputs.currentCorpusINR).toBe(0);
      expect(response.body.data.inputs.monthlyContributionINR).toBe(0);
      expect(response.body.data.assumptions.inflationPct).toBe(6); // default
      expect(response.body.data.assumptions.preRetReturnPct).toBe(10); // default
      expect(response.body.data.assumptions.postRetReturnPct).toBe(7); // default
      expect(response.body.data.inputs.lifeExpectancyAge).toBe(85); // default
    });

    it('should handle surplus scenario (no shortfall)', async () => {
      const mockServiceResult = {
        corpusNeededForEntireRetirement: 30000000,
        totalAccumulatedCorpus: 40000000,
        additionalAmountRequiredForRetirementCorpus: -10000000, // negative = surplus
        monthlyExpensesPostRetirement: 60000,
        canRetirePeacefully: '133%',
        canRetirePeacefullyMessage: "Congratulations!",
        investmentRequired: {
          at08Percent: 0,
          at10Percent: 0,
          at11Percent: 0,
          at12Percent: 0,
          at14Percent: 0
        },
        netWorth: 8000000
      };

      advancedRetirementCalculatorService.calculateAdvancedRetirement.mockResolvedValue(mockServiceResult);

      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 35,
          retirementAge: 60,
          monthlyExpensesINR: 45000,
          currency: 'INR',
          currentCorpusINR: 5000000,
          monthlyContributionINR: 20000
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
      expect(response.body.data.projection.shortfallINR).toBe(0);
      expect(response.body.data.projection.surplusINR).toBe(10000000);
      expect(response.body.data.projection.readinessPercentage).toBe(133);
    });
  });

  describe('Error Handling', () => {
    it('should return ERROR when service throws exception', async () => {
      advancedRetirementCalculatorService.calculateAdvancedRetirement.mockRejectedValue(
        new Error('Database connection failed')
      );

      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR'
        });

      expect(response.status).toBe(500);
      expect(response.body.status).toBe('ERROR');
      expect(response.body.messages[0]).toContain('temporarily unavailable');
    });

    it('should reject request without API key', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR'
        });

      expect(response.status).toBe(401);
    });
  });

  describe('Data Integrity', () => {
    it('should ensure all numeric fields are numbers in response (not strings)', async () => {
      const mockServiceResult = {
        corpusNeededForEntireRetirement: 50000000,
        totalAccumulatedCorpus: 30000000,
        additionalAmountRequiredForRetirementCorpus: 20000000,
        monthlyExpensesPostRetirement: 75000,
        canRetirePeacefully: '60%',
        canRetirePeacefullyMessage: "You're well on your way!",
        netWorth: 5000000
      };

      advancedRetirementCalculatorService.calculateAdvancedRetirement.mockResolvedValue(mockServiceResult);

      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR'
        });

      expect(response.status).toBe(200);
      
      // Verify all INR fields are numbers
      expect(typeof response.body.data.inputs.monthlyExpensesINR).toBe('number');
      expect(typeof response.body.data.inputs.currentCorpusINR).toBe('number');
      expect(typeof response.body.data.projection.totalRetirementCorpusNeededINR).toBe('number');
      expect(typeof response.body.data.projection.projectedCorpusAtRetirementINR).toBe('number');
      expect(typeof response.body.data.projection.shortfallINR).toBe('number');
      expect(typeof response.body.data.projection.surplusINR).toBe('number');
      expect(typeof response.body.data.projection.monthlyExpenseAtRetirementINR).toBe('number');
      expect(typeof response.body.data.projection.annualExpenseAtRetirementINR).toBe('number');
      expect(typeof response.body.data.projection.readinessPercentage).toBe('number');
    });
  });

  describe('Monte Carlo Integration - Non-Breaking Behavior', () => {
    it('should return identical response structure when monteCarloEnabled=false', async () => {
      const mockServiceResult = {
        corpusNeededForEntireRetirement: 50000000,
        totalAccumulatedCorpus: 30000000,
        additionalAmountRequiredForRetirementCorpus: 20000000,
        monthlyExpensesPostRetirement: 75000,
        canRetirePeacefully: '60%',
        canRetirePeacefullyMessage: "You're well on your way!",
        netWorth: 5000000
      };

      advancedRetirementCalculatorService.calculateAdvancedRetirement.mockResolvedValue(mockServiceResult);

      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          monteCarloEnabled: false
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
      // Should NOT have monteCarlo field when disabled
      expect(response.body.data.monteCarlo).toBeUndefined();
    });

    it('should return identical response when monteCarloEnabled is omitted (default)', async () => {
      const mockServiceResult = {
        corpusNeededForEntireRetirement: 50000000,
        totalAccumulatedCorpus: 30000000,
        additionalAmountRequiredForRetirementCorpus: 20000000,
        monthlyExpensesPostRetirement: 75000,
        canRetirePeacefully: '60%',
        canRetirePeacefullyMessage: "You're well on your way!",
        netWorth: 5000000
      };

      advancedRetirementCalculatorService.calculateAdvancedRetirement.mockResolvedValue(mockServiceResult);

      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR'
          // monteCarloEnabled not provided - should default to false
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
      expect(response.body.data.monteCarlo).toBeUndefined();
    });
  });

  describe('Monte Carlo Integration - Enabled', () => {
    it('should add monteCarlo field when monteCarloEnabled=true with volatility', async () => {
      const mockServiceResult = {
        corpusNeededForEntireRetirement: 50000000,
        totalAccumulatedCorpus: 30000000,
        additionalAmountRequiredForRetirementCorpus: 20000000,
        monthlyExpensesPostRetirement: 75000,
        canRetirePeacefully: '60%',
        canRetirePeacefullyMessage: "You're well on your way!",
        netWorth: 5000000
      };

      advancedRetirementCalculatorService.calculateAdvancedRetirement.mockResolvedValue(mockServiceResult);

      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          currentCorpusINR: 1000000,
          monthlyContributionINR: 10000,
          monteCarloEnabled: true,
          volatility: 0.15,
          simulations: 1000,
          seed: 12345
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
      
      // Should have monteCarlo field
      expect(response.body.data.monteCarlo).toBeDefined();
      expect(response.body.data.monteCarlo.simulations).toBe(1000);
      expect(response.body.data.monteCarlo.returnModel).toBe('normal');
      expect(response.body.data.monteCarlo.volatility).toBe(0.15);
      expect(response.body.data.monteCarlo.seed).toBe(12345);
      
      // Should have stats
      expect(response.body.data.monteCarlo.stats).toBeDefined();
      expect(response.body.data.monteCarlo.stats.meanCorpus).toBeGreaterThan(0);
      expect(response.body.data.monteCarlo.stats.medianCorpus).toBeGreaterThan(0);
      expect(response.body.data.monteCarlo.stats.percentile10).toBeDefined();
      expect(response.body.data.monteCarlo.stats.percentile25).toBeDefined();
      expect(response.body.data.monteCarlo.stats.percentile75).toBeDefined();
      expect(response.body.data.monteCarlo.stats.percentile90).toBeDefined();
      
      // Original deterministic projection should still be present
      expect(response.body.data.projection).toBeDefined();
      expect(response.body.data.projection.projectedCorpusAtRetirementINR).toBe(30000000);
    });

    it('should return ERROR when volatility is missing with monteCarloEnabled=true', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          monteCarloEnabled: true
          // volatility missing
        });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('ERROR');
      expect(response.body.messages[0]).toContain('volatility is required');
    });

    it('should return ERROR when volatility is out of range (< 0)', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          monteCarloEnabled: true,
          volatility: -0.1
        });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('ERROR');
      expect(response.body.messages[0]).toContain('between 0 and 1');
    });

    it('should return ERROR when volatility is out of range (> 1)', async () => {
      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          monteCarloEnabled: true,
          volatility: 1.5
        });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('ERROR');
      expect(response.body.messages[0]).toContain('between 0 and 1');
    });

    it('should produce deterministic results with same seed', async () => {
      const mockServiceResult = {
        corpusNeededForEntireRetirement: 50000000,
        totalAccumulatedCorpus: 30000000,
        additionalAmountRequiredForRetirementCorpus: 20000000,
        monthlyExpensesPostRetirement: 75000,
        canRetirePeacefully: '60%',
        canRetirePeacefullyMessage: "You're well on your way!",
        netWorth: 5000000
      };

      advancedRetirementCalculatorService.calculateAdvancedRetirement.mockResolvedValue(mockServiceResult);

      // First call with seed
      const response1 = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          currentCorpusINR: 1000000,
          monthlyContributionINR: 10000,
          monteCarloEnabled: true,
          volatility: 0.15,
          simulations: 500,
          seed: 99999
        });

      // Second call with same seed
      const response2 = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          currentCorpusINR: 1000000,
          monthlyContributionINR: 10000,
          monteCarloEnabled: true,
          volatility: 0.15,
          simulations: 500,
          seed: 99999
        });

      expect(response1.status).toBe(200);
      expect(response2.status).toBe(200);

      // Results should be identical with same seed
      expect(response1.body.data.monteCarlo.stats.meanCorpus)
        .toBe(response2.body.data.monteCarlo.stats.meanCorpus);
      expect(response1.body.data.monteCarlo.stats.medianCorpus)
        .toBe(response2.body.data.monteCarlo.stats.medianCorpus);
      expect(response1.body.data.monteCarlo.stats.percentile10)
        .toBe(response2.body.data.monteCarlo.stats.percentile10);
    });

    it('should respect simulations clamp (min 200, max 5000)', async () => {
      const mockServiceResult = {
        corpusNeededForEntireRetirement: 50000000,
        totalAccumulatedCorpus: 30000000,
        additionalAmountRequiredForRetirementCorpus: 20000000,
        monthlyExpensesPostRetirement: 75000,
        canRetirePeacefully: '60%',
        canRetirePeacefullyMessage: "You're well on your way!",
        netWorth: 5000000
      };

      advancedRetirementCalculatorService.calculateAdvancedRetirement.mockResolvedValue(mockServiceResult);

      // Test clamping to max
      const response1 = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          monteCarloEnabled: true,
          volatility: 0.15,
          simulations: 10000, // Over max
          seed: 12345
        });

      expect(response1.status).toBe(200);
      expect(response1.body.data.monteCarlo.simulations).toBe(5000); // Clamped to max

      // Test clamping to min
      const response2 = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          monteCarloEnabled: true,
          volatility: 0.15,
          simulations: 50, // Under min
          seed: 12345
        });

      expect(response2.status).toBe(200);
      expect(response2.body.data.monteCarlo.simulations).toBe(200); // Clamped to min
    });

    it('should verify percentiles are in correct order', async () => {
      const mockServiceResult = {
        corpusNeededForEntireRetirement: 50000000,
        totalAccumulatedCorpus: 30000000,
        additionalAmountRequiredForRetirementCorpus: 20000000,
        monthlyExpensesPostRetirement: 75000,
        canRetirePeacefully: '60%',
        canRetirePeacefullyMessage: "You're well on your way!",
        netWorth: 5000000
      };

      advancedRetirementCalculatorService.calculateAdvancedRetirement.mockResolvedValue(mockServiceResult);

      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          currentCorpusINR: 1000000,
          monthlyContributionINR: 10000,
          monteCarloEnabled: true,
          volatility: 0.15,
          simulations: 2000,
          seed: 54321
        });

      expect(response.status).toBe(200);
      const stats = response.body.data.monteCarlo.stats;

      // Verify percentiles are in ascending order
      expect(stats.percentile10).toBeLessThanOrEqual(stats.percentile25);
      expect(stats.percentile25).toBeLessThanOrEqual(stats.medianCorpus);
      expect(stats.medianCorpus).toBeLessThanOrEqual(stats.percentile75);
      expect(stats.percentile75).toBeLessThanOrEqual(stats.percentile90);
    });

    it('should support lognormal return model', async () => {
      const mockServiceResult = {
        corpusNeededForEntireRetirement: 50000000,
        totalAccumulatedCorpus: 30000000,
        additionalAmountRequiredForRetirementCorpus: 20000000,
        monthlyExpensesPostRetirement: 75000,
        canRetirePeacefully: '60%',
        canRetirePeacefullyMessage: "You're well on your way!",
        netWorth: 5000000
      };

      advancedRetirementCalculatorService.calculateAdvancedRetirement.mockResolvedValue(mockServiceResult);

      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          currentCorpusINR: 1000000,
          monthlyContributionINR: 10000,
          monteCarloEnabled: true,
          volatility: 0.15,
          returnModel: 'lognormal',
          simulations: 1000,
          seed: 11111
        });

      expect(response.status).toBe(200);
      expect(response.body.data.monteCarlo.returnModel).toBe('lognormal');
      expect(response.body.data.monteCarlo.stats.meanCorpus).toBeGreaterThan(0);
    });

    it('should use expectedReturn if provided, otherwise use preRetReturnPct', async () => {
      const mockServiceResult = {
        corpusNeededForEntireRetirement: 50000000,
        totalAccumulatedCorpus: 30000000,
        additionalAmountRequiredForRetirementCorpus: 20000000,
        monthlyExpensesPostRetirement: 75000,
        canRetirePeacefully: '60%',
        canRetirePeacefullyMessage: "You're well on your way!",
        netWorth: 5000000
      };

      advancedRetirementCalculatorService.calculateAdvancedRetirement.mockResolvedValue(mockServiceResult);

      const response = await request(app)
        .post('/v1/rr/retirement/projection')
        .set('x-api-key', 'test-api-key-12345')
        .send({
          age: 30,
          retirementAge: 60,
          monthlyExpensesINR: 50000,
          currency: 'INR',
          currentCorpusINR: 1000000,
          monthlyContributionINR: 10000,
          monteCarloEnabled: true,
          volatility: 0.15,
          expectedReturn: 12, // Explicit expected return
          preRetReturnPct: 10, // Should not be used
          simulations: 500,
          seed: 22222
        });

      expect(response.status).toBe(200);
      // expectedReturn of 12 should be converted to 0.12
      expect(response.body.data.monteCarlo.expectedReturn).toBeCloseTo(0.12, 5);
    });
  });
});
