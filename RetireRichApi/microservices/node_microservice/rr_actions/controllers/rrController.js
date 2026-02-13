// rrController.js - Controller for ChatGPT Actions API
const {
  createOKResponse,
  createNeedsInputResponse,
  createDeniedResponse,
  createErrorResponse,
  createUpgradeRequiredResponse
} = require('../utils/rrResponse');
const {
  validateEligibilityCheck,
  validateRetirementProjection,
  validateRetirementOptimize,
  validateGoalsPlan,
  validateEntitlementStatus
} = require('../schemas/rrSchemas');
const {
  checkAdvancedAccess,
  getEntitlementStatus
} = require('../services/entitlementService');
const { calculateGoalsPlan } = require('../services/goalsService');
const { calculateRetirementProjectionWrapper } = require('../services/retirementProjectionService');
const logger = require('../../helpers/logger');
const math = require('mathjs');

// Age and currency constants
const MIN_AGE = 18;
const MAX_AGE = 60;
const ALLOWED_CURRENCY = 'INR';

/**
 * Health check endpoint for RR Actions API
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.health = async (req, res) => {
  try {
    // Read version from package.json
    const packageJson = require('../../../package.json');
    
    const data = {
      service: 'RetireRich Actions API',
      version: packageJson.version || '1.0.0',
      uptime: Math.floor(process.uptime()),
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString()
    };

    res.json(createOKResponse(data, [], req.requestId));
  } catch (error) {
    logger.error('Error in health check:', { error: error.message, requestId: req.requestId });
    res.status(500).json(createErrorResponse('Health check failed. Please contact support with request ID.', req.requestId));
  }
};

/**
 * Eligibility check endpoint
 * Validates age (18-60) and currency (INR only)
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.checkEligibility = async (req, res) => {
  try {
    const warnings = req.piiWarnings || [];
    const validation = validateEligibilityCheck(req.body);

    if (!validation.success) {
      return res.status(400).json(
        createErrorResponse('Invalid request format. Please check your input.', req.requestId)
      );
    }

    const { age, currency } = validation.data;

    // Check for missing required fields
    const missingFields = [];
    if (age === undefined) missingFields.push('age');
    if (!currency) missingFields.push('currency');

    if (missingFields.length > 0) {
      return res.json(createNeedsInputResponse(missingFields, [], req.requestId));
    }

    // Currency gate: only INR allowed
    if (currency !== ALLOWED_CURRENCY) {
      return res.json(
        createDeniedResponse(
          `Only ${ALLOWED_CURRENCY} currency is supported at this time. Please use INR for calculations.`,
          req.requestId
        )
      );
    }

    // Age gate: 18-60 inclusive
    if (age < MIN_AGE || age > MAX_AGE) {
      return res.json(
        createDeniedResponse(
          `Service is available for ages ${MIN_AGE}-${MAX_AGE} only. Your age (${age}) is outside this range.`,
          req.requestId
        )
      );
    }

    // Eligible
    const data = {
      eligible: true,
      age,
      currency,
      message: 'You are eligible to use the RetireRich retirement planning service.'
    };

    res.json(createOKResponse(data, warnings, req.requestId));
  } catch (error) {
    logger.error('Error in eligibility check:', { error: error.message, requestId: req.requestId });
    res.status(500).json(createErrorResponse('Service temporarily unavailable. Please try again later.', req.requestId));
  }
};

/**
 * Retirement projection endpoint
 * Calculates retirement corpus and projections based on user inputs
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.retirementProjection = async (req, res) => {
  try {
    const warnings = req.piiWarnings || [];
    const validation = validateRetirementProjection(req.body);

    if (!validation.success) {
      return res.status(400).json(
        createErrorResponse('Invalid request format. Please check your input.', req.requestId)
      );
    }

    const input = validation.data;

    // Check for missing required fields
    const missingFields = [];
    if (input.age === undefined) missingFields.push('age');
    if (input.retirementAge === undefined) missingFields.push('retirementAge');
    if (input.monthlyExpensesINR === undefined) missingFields.push('monthlyExpensesINR');
    if (!input.currency) missingFields.push('currency');

    if (missingFields.length > 0) {
      return res.json(createNeedsInputResponse(missingFields, [], req.requestId));
    }

    // Currency gate
    if (input.currency !== ALLOWED_CURRENCY) {
      return res.json(
        createDeniedResponse(
          `Only ${ALLOWED_CURRENCY} currency is supported. Please use INR for calculations.`,
          req.requestId
        )
      );
    }

    // Age gate
    if (input.age < MIN_AGE || input.age > MAX_AGE) {
      return res.json(
        createDeniedResponse(
          `Service is available for ages ${MIN_AGE}-${MAX_AGE} only. Your age (${input.age}) is outside this range.`,
          req.requestId
        )
      );
    }

    // Business logic validation
    if (input.retirementAge <= input.age) {
      return res.json(
        createDeniedResponse('Retirement age must be greater than current age.', req.requestId)
      );
    }

    if (input.lifeExpectancyAge <= input.retirementAge) {
      return res.json(
        createDeniedResponse('Life expectancy age must be greater than retirement age.', req.requestId)
      );
    }

    // Monte Carlo validation (if enabled)
    if (input.monteCarloEnabled) {
      // Volatility is required when Monte Carlo is enabled
      if (input.volatility === undefined || input.volatility === null) {
        return res.status(400).json(
          createErrorResponse('volatility is required when monteCarloEnabled is true.', req.requestId)
        );
      }
      
      // Validate volatility range (0 to 1, representing 0% to 100%)
      if (input.volatility < 0 || input.volatility > 1) {
        return res.status(400).json(
          createErrorResponse('volatility must be between 0 and 1 (e.g., 0.15 for 15% volatility).', req.requestId)
        );
      }
    }

    // Perform retirement calculation using existing retirementCalculatorService
    const projection = await calculateRetirementProjectionWrapper(input);

    res.json(createOKResponse(projection, warnings, req.requestId));
  } catch (error) {
    logger.error('Error in retirement projection:', { error: error.message, requestId: req.requestId });
    res.status(500).json(createErrorResponse('Service temporarily unavailable. Please try again later.', req.requestId));
  }
};

/**
 * Retirement optimization endpoint
 * Suggests monthly investment needed to reach retirement goals
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.retirementOptimize = async (req, res) => {
  try {
    const warnings = req.piiWarnings || [];
    const validation = validateRetirementOptimize(req.body);

    if (!validation.success) {
      return res.status(400).json(
        createErrorResponse('Invalid request format. Please check your input.', req.requestId)
      );
    }

    const input = validation.data;

    // Check for missing required fields
    const missingFields = [];
    if (input.age === undefined) missingFields.push('age');
    if (input.retirementAge === undefined) missingFields.push('retirementAge');
    if (input.monthlyExpensesINR === undefined) missingFields.push('monthlyExpensesINR');
    if (input.targetCorpusINR === undefined) missingFields.push('targetCorpusINR');
    if (!input.currency) missingFields.push('currency');

    if (missingFields.length > 0) {
      return res.json(createNeedsInputResponse(missingFields, [], req.requestId));
    }

    // Currency gate
    if (input.currency !== ALLOWED_CURRENCY) {
      return res.json(
        createDeniedResponse(
          `Only ${ALLOWED_CURRENCY} currency is supported. Please use INR for calculations.`,
          req.requestId
        )
      );
    }

    // Age gate
    if (input.age < MIN_AGE || input.age > MAX_AGE) {
      return res.json(
        createDeniedResponse(
          `Service is available for ages ${MIN_AGE}-${MAX_AGE} only. Your age (${input.age}) is outside this range.`,
          req.requestId
        )
      );
    }

    // Business logic validation
    if (input.retirementAge <= input.age) {
      return res.json(
        createDeniedResponse('Retirement age must be greater than current age.', req.requestId)
      );
    }

    // Perform optimization calculation
    const optimization = calculateRetirementOptimization(input);

    res.json(createOKResponse(optimization, warnings, req.requestId));
  } catch (error) {
    logger.error('Error in retirement optimization:', { error: error.message, requestId: req.requestId });
    res.status(500).json(createErrorResponse('Service temporarily unavailable. Please try again later.', req.requestId));
  }
};

// NOTE: calculateRetirementProjection function removed - now using retirementProjectionService wrapper
// which calls the existing retirementCalculatorService.calculateRetirement function

/**
 * Calculate retirement optimization (monthly investment needed)
 * @param {object} input - Validated input parameters
 * @returns {object} Optimization results
 */
function calculateRetirementOptimization(input) {
  const yearsToRetirement = input.retirementAge - input.age;
  const months = yearsToRetirement * 12;
  
  // Convert percentages to decimals
  const inflationRate = input.inflationPct / 100;
  const preRetReturn = input.preRetReturnPct / 100;
  const monthlyRate = preRetReturn / 12;

  // Calculate future value of current corpus
  const futureValueCurrentCorpus = input.currentCorpusINR * Math.pow(1 + preRetReturn, yearsToRetirement);

  // Calculate remaining corpus needed
  const remainingCorpusNeeded = Math.max(0, input.targetCorpusINR - futureValueCurrentCorpus);

  // Calculate required monthly investment
  // Using FV of annuity formula: FV = PMT * ((1+r)^n - 1) / r * (1+r)
  let monthlyInvestmentNeeded = 0;
  if (remainingCorpusNeeded > 0 && months > 0) {
    monthlyInvestmentNeeded = remainingCorpusNeeded / 
      (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
  }

  // Calculate at different return rates
  const returnRates = [8, 10, 12, 14];
  const investmentOptions = returnRates.map(rate => {
    const annualRate = rate / 100;
    const mRate = annualRate / 12;
    const futureCorpus = input.currentCorpusINR * Math.pow(1 + annualRate, yearsToRetirement);
    const remaining = Math.max(0, input.targetCorpusINR - futureCorpus);
    
    let monthly = 0;
    if (remaining > 0 && months > 0) {
      monthly = remaining / (((Math.pow(1 + mRate, months) - 1) / mRate) * (1 + mRate));
    }

    return {
      returnRatePct: rate,
      monthlyInvestmentNeededINR: Math.round(monthly)
    };
  });

  return {
    inputs: {
      currentAge: input.age,
      retirementAge: input.retirementAge,
      targetCorpusINR: Math.round(input.targetCorpusINR),
      currentCorpusINR: Math.round(input.currentCorpusINR)
    },
    optimization: {
      yearsToRetirement,
      futureValueOfCurrentCorpusINR: Math.round(futureValueCurrentCorpus),
      remainingCorpusNeededINR: Math.round(remainingCorpusNeeded),
      monthlyInvestmentNeededINR: Math.round(monthlyInvestmentNeeded),
      investmentOptionsAtDifferentReturns: investmentOptions
    },
    assumptions: {
      inflationPct: input.inflationPct,
      preRetReturnPct: input.preRetReturnPct
    }
  };
}

/**
 * Get entitlement status endpoint
 * Returns user's entitlement tier, trial status, and subscription status
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.getEntitlementStatus = async (req, res) => {
  try {
    const validation = validateEntitlementStatus(req.query);

    if (!validation.success) {
      return res.status(400).json(
        createErrorResponse('Invalid request format. Please check your input.', req.requestId)
      );
    }

    const { userId } = validation.data;

    // Check for missing userId
    if (!userId) {
      return res.json(createNeedsInputResponse(['userId'], [], req.requestId));
    }

    // Get entitlement status (safe failure wraps DB errors)
    const status = await getEntitlementStatus(userId);

    res.json(createOKResponse(status, [], req.requestId));
  } catch (error) {
    logger.error('Error in getEntitlementStatus:', { error: error.message, requestId: req.requestId });
    res.status(500).json(createErrorResponse('Service temporarily unavailable. Please try again later.', req.requestId));
  }
};

/**
 * Goals planning endpoint (Advanced feature)
 * Calculates retirement projection with user-defined goals
 * Requires active trial or subscription
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.goalsPlan = async (req, res) => {
  try {
    const warnings = req.piiWarnings || [];
    const validation = validateGoalsPlan(req.body);

    if (!validation.success) {
      return res.status(400).json(
        createErrorResponse('Invalid request format. Please check your input.', req.requestId)
      );
    }

    const input = validation.data;

    // Check for missing required fields
    const missingFields = [];
    if (!input.userId) missingFields.push('userId');
    if (input.age === undefined) missingFields.push('age');
    if (input.retirementAge === undefined) missingFields.push('retirementAge');
    if (input.monthlyExpensesINR === undefined) missingFields.push('monthlyExpensesINR');
    if (!input.currency) missingFields.push('currency');
    if (!input.goals || input.goals.length === 0) missingFields.push('goals');

    if (missingFields.length > 0) {
      return res.json(createNeedsInputResponse(missingFields, [], req.requestId));
    }

    // Currency gate: only INR allowed
    if (input.currency !== ALLOWED_CURRENCY) {
      return res.json(
        createDeniedResponse(
          `Only ${ALLOWED_CURRENCY} currency is supported. Please use INR for calculations.`,
          req.requestId
        )
      );
    }

    // Age gate: 18-60 inclusive
    if (input.age < MIN_AGE || input.age > MAX_AGE) {
      return res.json(
        createDeniedResponse(
          `Service is available for ages ${MIN_AGE}-${MAX_AGE} only. Your age (${input.age}) is outside this range.`,
          req.requestId
        )
      );
    }

    // Business logic validation
    if (input.retirementAge <= input.age) {
      return res.json(
        createDeniedResponse('Retirement age must be greater than current age.', req.requestId)
      );
    }

    if (input.lifeExpectancyAge <= input.retirementAge) {
      return res.json(
        createDeniedResponse('Life expectancy age must be greater than retirement age.', req.requestId)
      );
    }

    // Validate goal target years
    const currentYear = new Date().getFullYear();
    for (const goal of input.goals) {
      if (goal.targetYear < currentYear) {
        return res.json(
          createDeniedResponse(`Goal "${goal.name}" has a target year (${goal.targetYear}) in the past. Please use current or future years.`, req.requestId)
        );
      }
    }

    // Check entitlement and trial status (ADVANCED FEATURE - safe failure wraps DB errors)
    let accessCheck;
    try {
      accessCheck = await checkAdvancedAccess(input.userId);
    } catch (error) {
      // Safe failure: If DB connection fails, grant temporary access (graceful degradation)
      logger.warn('Entitlement check failed, granting temporary access:', { error: error.message, userId: input.userId });
      accessCheck = {
        hasAccess: true,
        entitlement: {
          tier: 'ADVANCED',
          subscriptionStatus: 'NONE',
          trialEndsAt: null
        },
        isNewTrial: false,
        temporaryAccess: true
      };
    }
    
    if (!accessCheck.hasAccess) {
      return res.json(
        createUpgradeRequiredResponse(
          accessCheck.reason,
          {
            userId: input.userId,
            trialEnded: true,
            subscriptionRequired: true
          },
          req.requestId
        )
      );
    }

    // Perform goals planning calculation
    const goalsPlan = calculateGoalsPlan(input);

    // Add trial info to response if user is on trial
    const responseData = { ...goalsPlan };
    if (accessCheck.isNewTrial) {
      responseData.trialInfo = {
        isNewTrial: true,
        trialEndsAt: accessCheck.entitlement.trialEndsAt,
        message: 'Trial activated for Goals Planning feature (30 days).'
      };
    } else if (accessCheck.entitlement.subscriptionStatus === 'NONE') {
      // On trial but not new
      const now = new Date();
      const trialEndsAt = new Date(accessCheck.entitlement.trialEndsAt);
      const daysRemaining = Math.max(0, Math.ceil((trialEndsAt - now) / (1000 * 60 * 60 * 24)));
      responseData.trialInfo = {
        trialActive: true,
        trialEndsAt: accessCheck.entitlement.trialEndsAt,
        daysRemaining,
        message: `Trial ends in ${daysRemaining} day(s).`
      };
    }

    res.json(createOKResponse(responseData, warnings, req.requestId));
  } catch (error) {
    logger.error('Error in goals planning:', { error: error.message, requestId: req.requestId });
    res.status(500).json(createErrorResponse('Service temporarily unavailable. Please try again later.', req.requestId));
  }
};

module.exports = {
  health: exports.health,
  checkEligibility: exports.checkEligibility,
  retirementProjection: exports.retirementProjection,
  retirementOptimize: exports.retirementOptimize,
  getEntitlementStatus: exports.getEntitlementStatus,
  goalsPlan: exports.goalsPlan
};
