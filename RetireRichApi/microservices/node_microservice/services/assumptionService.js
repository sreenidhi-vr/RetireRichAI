const express = require('express');
const router = express.Router();
const log4js = require('log4js');
const logConfiguration = require('../../log4js.config.json');
log4js.configure(logConfiguration);
const logger = log4js.getLogger('assumptionService');
require('dotenv').config()

/**
 * This method reads the inflation rate, life expectancy, and safe withdrawal rate from environment variables
 * and returns them as an object.
 * @returns {Object} - An object with the three properties: inflationRate, lifeExpectancy, and safeWithdrawalRate
 */
exports.getAssumptions = () => {
    try {
        logger.info('Calling getAssumptions service');
        const assumptions = {};

        //read the data from environment files
        assumptions.inflationRate = process.env.INFLATION_RATE_INDIA * 100;
        assumptions.lifeExpectancy = process.env.AVERAGE_LIFE_EXPECTANCY;
        assumptions.safeWithdrawalRate = process.env.SAFE_WITHDRAWAL_RATE * 100;

        //return the assumptions
        logger.info('Assumptions:', assumptions);
        return assumptions;
    } catch (error) {
        logger.info('Error in getAssumptions service', error);
    }
};


