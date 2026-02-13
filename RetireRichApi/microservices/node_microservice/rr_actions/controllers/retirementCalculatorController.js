// retirementCalculatorController.js - Controllers for Simple and Advanced Retirement Calculators
const log4js = require('log4js');
const logger = log4js.getLogger('RetirementCalculatorController');
const simpleRetirementService = require('../../services/simpleRetirementCalculatorService');
const advancedRetirementService = require('../../services/advancedRetirementCalculatorService');
const { validateSimpleRetirement, validateAdvancedRetirement } = require('../schemas/retirementCalculatorSchemas');
const { sendSuccess, sendError, sendValidationError } = require('../utils/rrResponse');

/**
 * Controller for Simple Retirement Calculator
 * POST /api/v1/rr/retirement/simple
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 */
async function calculateSimpleRetirement(req, res) {
  try {
    logger.info('Simple Retirement Calculator - Request received');

    // Validate request body
    const validation = validateSimpleRetirement(req.body);
    
    if (!validation.success) {
      logger.warn('Simple Retirement Calculator - Validation failed:', validation.error);
      return sendValidationError(res, validation.error.errors);
    }

    // Call service
    const result = await simpleRetirementService.calculateSimpleRetirement(validation.data);

    logger.info('Simple Retirement Calculator - Success');
    return sendSuccess(res, result, 'Simple retirement calculation completed successfully');

  } catch (error) {
    logger.error('Simple Retirement Calculator - Error:', error);
    return sendError(res, error.message || 'Failed to calculate simple retirement plan', 500);
  }
}

/**
 * Controller for Advanced Retirement Calculator
 * POST /api/v1/rr/retirement/advanced
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 */
async function calculateAdvancedRetirement(req, res) {
  try {
    logger.info('Advanced Retirement Calculator - Request received');

    // Validate request body
    const validation = validateAdvancedRetirement(req.body);
    
    if (!validation.success) {
      logger.warn('Advanced Retirement Calculator - Validation failed:', validation.error);
      return sendValidationError(res, validation.error.errors);
    }

    // Check for PII and warn if found (but don't reject)
    const piiWarnings = checkForPII(req.body);
    
    // Call service
    const result = await advancedRetirementService.calculateAdvancedRetirement(validation.data);

    // Add PII warning to response if applicable
    if (piiWarnings.length > 0) {
      result.warnings = piiWarnings;
      logger.warn('Advanced Retirement Calculator - PII detected:', piiWarnings);
    }

    logger.info('Advanced Retirement Calculator - Success');
    return sendSuccess(res, result, 'Advanced retirement calculation completed successfully');

  } catch (error) {
    logger.error('Advanced Retirement Calculator - Error:', error);
    return sendError(res, error.message || 'Failed to calculate advanced retirement plan', 500);
  }
}

/**
 * Health check endpoint for retirement calculators
 * GET /api/v1/rr/retirement/health
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 */
async function healthCheck(req, res) {
  try {
    const health = {
      status: 'OK',
      timestamp: new Date().toISOString(),
      calculators: {
        simple: 'available',
        advanced: 'available'
      },
      version: '1.0.0'
    };

    return sendSuccess(res, health, 'Retirement calculators are healthy');
  } catch (error) {
    logger.error('Health check - Error:', error);
    return sendError(res, 'Health check failed', 500);
  }
}

/**
 * Get calculator info and supported features
 * GET /api/v1/rr/retirement/info
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 */
async function getCalculatorInfo(req, res) {
  try {
    const info = {
      calculators: {
        simple: {
          name: 'Simple Retirement Calculator',
          description: 'Basic retirement calculator with flat input structure',
          endpoint: '/api/v1/rr/retirement/simple',
          method: 'POST',
          requiredFields: ['age', 'retirementAge', 'monthlyExpenses'],
          optionalFields: ['lifeExpectancy', 'currentCorpus', 'monthlyContribution', 'inflationRate', 'preRetirementReturn', 'postRetirementReturn', 'currency'],
          features: [
            'Basic retirement corpus calculation',
            'Inflation-adjusted expenses',
            'SIP contribution projection',
            'Shortfall/surplus analysis',
            'Additional investment recommendations'
          ]
        },
        advanced: {
          name: 'Advanced Retirement Calculator',
          description: 'Comprehensive retirement calculator with complex data inputs',
          endpoint: '/api/v1/rr/retirement/advanced',
          method: 'POST',
          requiredFields: ['personalDetails', 'monthlyExpenses'],
          optionalFields: ['investments', 'dependents', 'goals', 'inflationRate', 'lifeExpectancy', 'currency'],
          features: [
            'Multiple investment types (MF, FD, Gold, Stocks, PPF, NPS, etc.)',
            'Dependent management with expense tracking',
            'Future goals with inflation compounding',
            'Investment diversification analysis',
            'Risk factor assessment',
            'Detailed recommendations by category',
            'Year-on-year expense breakdown'
          ],
          supportedInvestmentTypes: [
            'mutual_fund', 'fixed_deposit', 'gold', 'stocks', 'bonds', 
            'ppf', 'nps', 'epf', 'real_estate', 'other'
          ],
          supportedGoalCategories: [
            'education', 'wedding', 'property', 'vehicle', 'travel', 
            'healthcare', 'business', 'other'
          ],
          supportedDependentRelationships: [
            'spouse', 'child', 'parent', 'in_law', 'sibling', 'other'
          ]
        }
      },
      version: '1.0.0',
      documentation: 'https://api.retirerich.com/docs/calculators'
    };

    return sendSuccess(res, info, 'Calculator information retrieved successfully');
  } catch (error) {
    logger.error('Get calculator info - Error:', error);
    return sendError(res, 'Failed to retrieve calculator info', 500);
  }
}

/**
 * Check for PII (Personally Identifiable Information) in request
 * Returns array of warnings if PII is detected
 * @param {object} data - Request data
 * @returns {array} Array of warning messages
 */
function checkForPII(data) {
  const warnings = [];
  const piiFields = ['name', 'email', 'phone', 'phoneNumber', 'address', 'pan', 'aadhar', 'ssn', 'passport'];
  
  function checkObject(obj, path = '') {
    if (typeof obj !== 'object' || obj === null) return;
    
    for (const key in obj) {
      const lowerKey = key.toLowerCase();
      const fullPath = path ? `${path}.${key}` : key;
      
      // Check if key name suggests PII
      if (piiFields.some(piiField => lowerKey.includes(piiField))) {
        warnings.push(`Potential PII detected in field: ${fullPath}. Please avoid sending PII data.`);
      }
      
      // Recursively check nested objects and arrays
      if (typeof obj[key] === 'object') {
        if (Array.isArray(obj[key])) {
          obj[key].forEach((item, index) => {
            checkObject(item, `${fullPath}[${index}]`);
          });
        } else {
          checkObject(obj[key], fullPath);
        }
      }
    }
  }
  
  checkObject(data);
  return warnings;
}

module.exports = {
  calculateSimpleRetirement,
  calculateAdvancedRetirement,
  healthCheck,
  getCalculatorInfo
};
