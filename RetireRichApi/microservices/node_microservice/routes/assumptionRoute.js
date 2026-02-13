const express = require('express');
const router = express.Router();

const log4js = require('log4js');
const logConfiguration = require('../../log4js.config.json');
log4js.configure(logConfiguration);
const logger = log4js.getLogger('assumptionService');
const assumptionsController = require('../controllers/assumptionController');

// Note: Authentication middleware can be added here when needed
// const authMiddleware = require('../rr_actions/middleware/rrAuth');
// router.use(authMiddleware);

/**
 * @route   GET /api/v1/assumptions
 * @desc    Get current system assumptions (inflation rate, life expectancy, safe withdrawal rate)
 * @access  Public (can be restricted with auth middleware later)
 */
router.get('/', assumptionsController.getUserAssumptions);

/**
 * @route   PUT /api/v1/assumptions
 * @desc    Update system assumptions (admin only)
 * @access  Public (should be restricted with auth middleware in production)
 */
router.put('/', assumptionsController.setAssumptions);

module.exports = router;