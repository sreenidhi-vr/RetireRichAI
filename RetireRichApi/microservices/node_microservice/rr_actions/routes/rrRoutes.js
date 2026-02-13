// rrRoutes.js - Routes for ChatGPT Actions API
const express = require('express');
const router = express.Router();
const rrController = require('../controllers/rrController');
const retirementCalculatorController = require('../controllers/retirementCalculatorController');
const { verifyRRApiKey } = require('../middleware/rrAuth');
const { sanitizePII } = require('../middleware/rrSanitize');
const { addCorrelationId } = require('../middleware/rrCorrelation');
const { structuredLogging } = require('../middleware/rrLogging');
const { strictRRCors } = require('../middleware/rrCors');

// Apply middleware in order:
// 1. Correlation ID (before any other middleware for tracing)
router.use(addCorrelationId);

// 2. Strict CORS for Actions API
router.use(strictRRCors);

// 3. Structured logging (logs request/response)
router.use(structuredLogging);

// 4. API key authentication
router.use(verifyRRApiKey);

// 5. PII sanitization
router.use(sanitizePII);

/**
 * @route GET /v1/rr/health
 * @desc Health check endpoint for RR Actions API
 * @access Private (requires x-api-key)
 */
router.get('/health', rrController.health);

/**
 * @route POST /v1/rr/eligibility/check
 * @desc Check user eligibility based on age and currency
 * @access Private (requires x-api-key)
 */
router.post('/eligibility/check', rrController.checkEligibility);

/**
 * @route POST /v1/rr/retirement/projection
 * @desc Calculate retirement corpus projection
 * @access Private (requires x-api-key)
 */
router.post('/retirement/projection', rrController.retirementProjection);

/**
 * @route POST /v1/rr/retirement/optimize
 * @desc Calculate optimal monthly investment for retirement goals
 * @access Private (requires x-api-key)
 */
router.post('/retirement/optimize', rrController.retirementOptimize);

/**
 * @route GET /v1/rr/entitlements/status
 * @desc Get user entitlement status (trial, subscription)
 * @access Private (requires x-api-key)
 */
router.get('/entitlements/status', rrController.getEntitlementStatus);

/**
 * @route POST /v1/rr/goals/plan
 * @desc Advanced goals planning with retirement projection (requires trial or subscription)
 * @access Private (requires x-api-key + active trial/subscription)
 */
router.post('/goals/plan', rrController.goalsPlan);

/**
 * @route POST /v1/rr/calculators/simple
 * @desc Simple retirement calculator with flat input structure
 * @access Private (requires x-api-key)
 */
router.post('/calculators/simple', retirementCalculatorController.calculateSimpleRetirement);

/**
 * @route POST /v1/rr/calculators/advanced
 * @desc Advanced retirement calculator with complex data inputs (investments, dependents, goals)
 * @access Private (requires x-api-key)
 */
router.post('/calculators/advanced', retirementCalculatorController.calculateAdvancedRetirement);

/**
 * @route GET /v1/rr/calculators/info
 * @desc Get calculator information and supported features
 * @access Private (requires x-api-key)
 */
router.get('/calculators/info', retirementCalculatorController.getCalculatorInfo);

module.exports = router;
