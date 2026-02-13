// retirementCalculators.test.js - Tests for Simple and Advanced Retirement Calculators
const request = require('supertest');
const app = require('../app');

describe('Retirement Calculators API', () => {
  
  // ========================================
  // SIMPLE RETIREMENT CALCULATOR TESTS
  // ========================================
  describe('POST /api/v1/rr/retirement/simple - Simple Calculator', () => {
    
    test('should calculate simple retirement with valid minimal input', async () => {
      const input = {
        age: 30,
        retirementAge: 60,
        monthlyExpenses: 50000
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/simple')
        .send(input)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('calculations');
      expect(response.body.data.calculations).toHaveProperty('yearsToRetirement', 30);
      expect(response.body.data.calculations).toHaveProperty('totalCorpusAtRetirement');
      expect(response.body.data.calculations).toHaveProperty('requiredRetirementCorpus');
      expect(response.body.data.calculations).toHaveProperty('readinessPercentage');
    });

    test('should calculate simple retirement with full input including corpus and SIP', async () => {
      const input = {
        age: 35,
        retirementAge: 60,
        lifeExpectancy: 85,
        monthlyExpenses: 60000,
        currentCorpus: 1000000,
        monthlyContribution: 10000,
        inflationRate: 6,
        preRetirementReturn: 12,
        postRetirementReturn: 7,
        currency: 'INR'
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/simple')
        .send(input)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.calculations.futureValueOfCurrentCorpus).toBeGreaterThan(1000000);
      expect(response.body.data.calculations.futureValueOfContributions).toBeGreaterThan(0);
      expect(response.body.data).toHaveProperty('recommendations');
      expect(Array.isArray(response.body.data.recommendations)).toBe(true);
    });

    test('should handle surplus scenario (no shortfall)', async () => {
      const input = {
        age: 50,
        retirementAge: 60,
        monthlyExpenses: 30000,
        currentCorpus: 50000000, // Large corpus
        monthlyContribution: 0,
        lifeExpectancy: 75
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/simple')
        .send(input)
        .expect(200);

      expect(response.body.data.calculations.surplus).toBeGreaterThan(0);
      expect(response.body.data.calculations.shortfall).toBe(0);
      expect(response.body.data.calculations.readinessPercentage).toBeGreaterThanOrEqual(100);
    });

    test('should return validation error for invalid age', async () => {
      const input = {
        age: 65,
        retirementAge: 60, // Age > retirement age
        monthlyExpenses: 50000
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/simple')
        .send(input)
        .expect(400);

      expect(response.body.status).toBe('error');
    });

    test('should return validation error for missing required fields', async () => {
      const input = {
        age: 30
        // Missing retirementAge and monthlyExpenses
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/simple')
        .send(input)
        .expect(400);

      expect(response.body.status).toBe('error');
    });

    test('should return validation error for negative monthly expenses', async () => {
      const input = {
        age: 30,
        retirementAge: 60,
        monthlyExpenses: -5000
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/simple')
        .send(input)
        .expect(400);

      expect(response.body.status).toBe('error');
    });

    test('should include yearly breakdown in response', async () => {
      const input = {
        age: 40,
        retirementAge: 60,
        monthlyExpenses: 40000,
        lifeExpectancy: 80
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/simple')
        .send(input)
        .expect(200);

      expect(response.body.data).toHaveProperty('yearlyBreakdown');
      expect(Array.isArray(response.body.data.yearlyBreakdown)).toBe(true);
      expect(response.body.data.yearlyBreakdown.length).toBeGreaterThan(0);
      expect(response.body.data.yearlyBreakdown[0]).toHaveProperty('year');
      expect(response.body.data.yearlyBreakdown[0]).toHaveProperty('age');
      expect(response.body.data.yearlyBreakdown[0]).toHaveProperty('monthlyExpense');
    });
  });

  // ========================================
  // ADVANCED RETIREMENT CALCULATOR TESTS
  // ========================================
  describe('POST /api/v1/rr/retirement/advanced - Advanced Calculator', () => {
    
    test('should calculate advanced retirement with minimal input', async () => {
      const input = {
        personalDetails: {
          age: 30,
          retirementAge: 60,
          gender: 'male'
        },
        monthlyExpenses: 50000
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/advanced')
        .send(input)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('calculations');
      expect(response.body.data).toHaveProperty('investmentSummary');
      expect(response.body.data).toHaveProperty('dependentsSummary');
      expect(response.body.data).toHaveProperty('goalsSummary');
      expect(response.body.data).toHaveProperty('riskFactors');
    });

    test('should calculate with investments (MF, FD, Gold, etc.)', async () => {
      const input = {
        personalDetails: {
          age: 35,
          retirementAge: 60
        },
        investments: [
          {
            type: 'mutual_fund',
            name: 'Equity MF Portfolio',
            currentValue: 500000,
            returnRate: 12,
            isLiquid: true
          },
          {
            type: 'fixed_deposit',
            name: 'Bank FD',
            currentValue: 300000,
            returnRate: 7,
            isLiquid: true
          },
          {
            type: 'gold',
            name: 'Physical Gold',
            currentValue: 200000,
            returnRate: 8,
            isLiquid: false
          },
          {
            type: 'ppf',
            name: 'Public Provident Fund',
            currentValue: 400000,
            returnRate: 7.1,
            isLiquid: false
          }
        ],
        monthlyExpenses: 60000,
        currency: 'INR'
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/advanced')
        .send(input)
        .expect(200);

      expect(response.body.data.investmentSummary.investments.length).toBe(4);
      expect(response.body.data.investmentSummary.totalCurrentValue).toBe(1400000);
      expect(response.body.data.investmentSummary.totalFutureValue).toBeGreaterThan(1400000);
      expect(response.body.data.investmentSummary.diversification).toHaveProperty('mutual_fund');
      expect(response.body.data.investmentSummary.diversification).toHaveProperty('gold');
    });

    test('should calculate with dependents (spouse, children, parents)', async () => {
      const input = {
        personalDetails: {
          age: 35,
          retirementAge: 60
        },
        dependents: [
          {
            relationship: 'spouse',
            age: 33,
            gender: 'female',
            annualExpense: 100000
          },
          {
            relationship: 'child',
            age: 5,
            gender: 'male',
            annualExpense: 150000
          },
          {
            relationship: 'parent',
            age: 65,
            gender: 'male',
            annualExpense: 80000
          }
        ],
        monthlyExpenses: 60000
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/advanced')
        .send(input)
        .expect(200);

      expect(response.body.data.dependentsSummary.totalCount).toBe(3);
      expect(response.body.data.dependentsSummary.dependents.length).toBe(3);
      expect(response.body.data.dependentsSummary.estimatedExpenses).toBeGreaterThan(0);
      expect(response.body.data.dependentsSummary.byRelationship).toHaveProperty('spouse');
      expect(response.body.data.dependentsSummary.byRelationship).toHaveProperty('child');
    });

    test('should calculate with goals and inflate them year-on-year', async () => {
      const currentYear = new Date().getFullYear();
      const input = {
        personalDetails: {
          age: 30,
          retirementAge: 60
        },
        goals: [
          {
            name: "Child's Higher Education",
            category: 'education',
            targetYear: currentYear + 10,
            currentAmount: 2000000
          },
          {
            name: "Daughter's Wedding",
            category: 'wedding',
            targetYear: currentYear + 15,
            currentAmount: 1500000
          },
          {
            name: 'Buy Property',
            category: 'property',
            targetYear: currentYear + 8,
            currentAmount: 5000000
          }
        ],
        monthlyExpenses: 70000,
        inflationRate: 6
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/advanced')
        .send(input)
        .expect(200);

      expect(response.body.data.goalsSummary.totalCount).toBe(3);
      expect(response.body.data.goalsSummary.goals.length).toBe(3);
      expect(response.body.data.goalsSummary.totalInflatedAmount).toBeGreaterThan(response.body.data.goalsSummary.totalCurrentAmount);
      
      // Check that each goal has inflation applied
      response.body.data.goalsSummary.goals.forEach(goal => {
        expect(goal).toHaveProperty('inflatedAmount');
        expect(goal).toHaveProperty('inflationImpact');
        expect(goal.inflatedAmount).toBeGreaterThanOrEqual(goal.currentAmount);
      });
    });

    test('should calculate comprehensive plan with all inputs', async () => {
      const currentYear = new Date().getFullYear();
      const input = {
        personalDetails: {
          age: 35,
          retirementAge: 60,
          gender: 'male'
        },
        investments: [
          {
            type: 'mutual_fund',
            name: 'Equity MF',
            currentValue: 1000000,
            returnRate: 12
          },
          {
            type: 'nps',
            name: 'National Pension Scheme',
            currentValue: 500000,
            returnRate: 10
          },
          {
            type: 'epf',
            name: 'Employee Provident Fund',
            currentValue: 800000,
            returnRate: 8.5
          }
        ],
        dependents: [
          {
            relationship: 'spouse',
            age: 33,
            annualExpense: 100000
          },
          {
            relationship: 'child',
            age: 8,
            annualExpense: 200000
          }
        ],
        goals: [
          {
            name: 'Education Fund',
            category: 'education',
            targetYear: currentYear + 10,
            currentAmount: 2500000
          },
          {
            name: 'Wedding Fund',
            category: 'wedding',
            targetYear: currentYear + 15,
            currentAmount: 2000000
          }
        ],
        monthlyExpenses: 80000,
        inflationRate: 6,
        lifeExpectancy: 85,
        currency: 'INR'
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/advanced')
        .send(input)
        .expect(200);

      // Validate all sections are present
      expect(response.body.data).toHaveProperty('investmentSummary');
      expect(response.body.data).toHaveProperty('dependentsSummary');
      expect(response.body.data).toHaveProperty('goalsSummary');
      expect(response.body.data).toHaveProperty('riskFactors');
      expect(response.body.data).toHaveProperty('recommendations');
      expect(response.body.data).toHaveProperty('yearlyBreakdown');

      // Validate calculations
      expect(response.body.data.calculations.totalRequiredCorpusWithGoals).toBeGreaterThan(
        response.body.data.calculations.requiredRetirementCorpus
      );
    });

    test('should assess risk factors correctly', async () => {
      const input = {
        personalDetails: {
          age: 45, // Late start
          retirementAge: 60
        },
        investments: [
          {
            type: 'fixed_deposit',
            currentValue: 500000,
            returnRate: 7
          }
        ],
        dependents: [
          { relationship: 'spouse', age: 43, annualExpense: 50000 },
          { relationship: 'child', age: 10, annualExpense: 100000 },
          { relationship: 'child', age: 8, annualExpense: 100000 },
          { relationship: 'parent', age: 70, annualExpense: 60000 }
        ],
        monthlyExpenses: 60000
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/advanced')
        .send(input)
        .expect(200);

      expect(response.body.data.riskFactors).toHaveProperty('overallRiskLevel');
      expect(response.body.data.riskFactors).toHaveProperty('risks');
      expect(Array.isArray(response.body.data.riskFactors.risks)).toBe(true);
      expect(response.body.data.riskFactors.totalRisks).toBeGreaterThan(0);
      
      // Should detect late start and multiple dependents
      const riskTypes = response.body.data.riskFactors.risks.map(r => r.type);
      expect(riskTypes).toContain('LATE_START');
      expect(riskTypes).toContain('MULTIPLE_DEPENDENTS');
    });

    test('should provide categorized recommendations', async () => {
      const input = {
        personalDetails: {
          age: 30,
          retirementAge: 60
        },
        monthlyExpenses: 50000
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/advanced')
        .send(input)
        .expect(200);

      expect(Array.isArray(response.body.data.recommendations)).toBe(true);
      expect(response.body.data.recommendations.length).toBeGreaterThan(0);
      
      response.body.data.recommendations.forEach(rec => {
        expect(rec).toHaveProperty('category');
        expect(rec).toHaveProperty('priority');
        expect(rec).toHaveProperty('message');
      });
    });

    test('should warn about PII if name field is included', async () => {
      const input = {
        personalDetails: {
          age: 30,
          retirementAge: 60,
          name: 'John Doe' // PII field
        },
        monthlyExpenses: 50000
      };

      const response = await request(app)
        .post('/api/v1/rr/retirement/advanced')
        .send(input)
        .expect(200);

      // Should still succeed but with warnings
      expect(response.body.data).toHaveProperty('warnings');
      expect(Array.isArray(response.body.data.warnings)).toBe(true);
      expect(response.body.data.warnings.length).toBeGreaterThan(0);
    });
  });

  // ========================================
  // UTILITY ENDPOINTS TESTS
  // ========================================
  describe('GET /api/v1/rr/retirement/health - Health Check', () => {
    test('should return health status', async () => {
      const response = await request(app)
        .get('/api/v1/rr/retirement/health')
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('status', 'OK');
      expect(response.body.data).toHaveProperty('calculators');
      expect(response.body.data.calculators.simple).toBe('available');
      expect(response.body.data.calculators.advanced).toBe('available');
    });
  });

  describe('GET /api/v1/rr/retirement/info - Calculator Info', () => {
    test('should return calculator information', async () => {
      const response = await request(app)
        .get('/api/v1/rr/retirement/info')
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('calculators');
      expect(response.body.data.calculators).toHaveProperty('simple');
      expect(response.body.data.calculators).toHaveProperty('advanced');
      
      // Check simple calculator info
      expect(response.body.data.calculators.simple).toHaveProperty('name');
      expect(response.body.data.calculators.simple).toHaveProperty('requiredFields');
      expect(response.body.data.calculators.simple).toHaveProperty('features');
      
      // Check advanced calculator info
      expect(response.body.data.calculators.advanced).toHaveProperty('name');
      expect(response.body.data.calculators.advanced).toHaveProperty('supportedInvestmentTypes');
      expect(response.body.data.calculators.advanced).toHaveProperty('supportedGoalCategories');
    });
  });
});
