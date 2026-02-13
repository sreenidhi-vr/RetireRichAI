// retirementCalculatorRoutes.js - Routes for Simple and Advanced Retirement Calculators
const express = require('express');
const router = express.Router();
const retirementCalculatorController = require('../controllers/retirementCalculatorController');

// Middleware (if needed)
// const { rrAuth } = require('../middleware/rrAuth');
// const { rrCors } = require('../middleware/rrCors');
// const { rrSanitize } = require('../middleware/rrSanitize');

/**
 * @route   GET /api/v1/rr/retirement/health
 * @desc    Health check for retirement calculators
 * @access  Public
 */
router.get('/health', retirementCalculatorController.healthCheck);

/**
 * @route   GET /api/v1/rr/retirement/info
 * @desc    Get calculator information and supported features
 * @access  Public
 */
router.get('/info', retirementCalculatorController.getCalculatorInfo);

/**
 * @route   POST /api/v1/rr/retirement/simple
 * @desc    Calculate retirement plan using simple calculator (flat structure)
 * @access  Public
 * @body    {
 *            age: number,
 *            retirementAge: number,
 *            monthlyExpenses: number,
 *            lifeExpectancy?: number,
 *            currentCorpus?: number,
 *            monthlyContribution?: number,
 *            inflationRate?: number,
 *            preRetirementReturn?: number,
 *            postRetirementReturn?: number,
 *            currency?: string
 *          }
 */
router.post('/simple', retirementCalculatorController.calculateSimpleRetirement);

/**
 * @route   POST /api/v1/rr/retirement/advanced
 * @desc    Calculate retirement plan using advanced calculator (complex data inputs)
 * @access  Public
 * @body    {
 *            personalDetails: {
 *              age: number,
 *              retirementAge: number,
 *              gender?: string
 *            },
 *            investments?: [{
 *              type: string,
 *              name?: string,
 *              currentValue: number,
 *              returnRate?: number,
 *              isLiquid?: boolean
 *            }],
 *            dependents?: [{
 *              relationship: string,
 *              age: number,
 *              gender?: string,
 *              annualExpense?: number
 *            }],
 *            goals?: [{
 *              name: string,
 *              category?: string,
 *              targetYear: number,
 *              currentAmount: number
 *            }],
 *            monthlyExpenses: number,
 *            inflationRate?: number,
 *            lifeExpectancy?: number,
 *            currency?: string
 *          }
 */
router.post('/advanced', retirementCalculatorController.calculateAdvancedRetirement);

module.exports = router;
