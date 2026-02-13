const express = require('express');
const router = express.Router();
const assumptionService = require('../services/assumptionService');
require('dotenv').config();
const {EncryptPayload, DecryptPayload} = require('../helpers/dataEncryption');


const log4js = require('log4js');
const logConfiguration = require('../../log4js.config.json');
log4js.configure(logConfiguration);
const logger = log4js.getLogger('assumptionService');



//Connect to DB
const { MongoClient } = require('mongodb');
const mongoUrl = process.env.DATABASE_URL; // Replace with your MongoDB connection string
const dbName =  process.env.DB_NAME;
const collectionName = process.env.ASSUMPTIONS_COLLECTION;
const maxRetries = process.env.DB_CONNECTIONS_MAX_RETRY;

// /**
//  * Retrieves the inflation rate, life expectancy, and safe withdrawal rate from environment variables
//  * and returns them as a JSON response.
//  *
//  * @param {object} req - The incoming HTTP request object.
//  * @param {object} res - The outgoing HTTP response object.
//  * @return {Promise<void>} A Promise that resolves with the assumptions in JSON format, or rejects with an error.
//  */
// exports.getAssumptions = async (req, res) => {
//     try {
//         const assumptions = await assumptionService.getAssumptions();
//         res.json(assumptions);
//     } catch (error) {
//         logger.info('Error in getAssumptions service', error);
//     }
// };




/**
 * Attempts to establish a connection to the MongoDB database using the provided connection string and retry mechanism.
 *
 * @returns {Promise<object>} A Promise that resolves with the MongoDB collection object if successful, or rejects with an error if unsuccessful.
 *
 * @throws Will throw an error if the maximum number of connection attempts is reached.
 *
 * @example
 * const collection = await connectToDatabase();
 * // Use the collection object for further database operations
 */
async function connectToDatabase() {
  let client;
  logger.info('MongoDB connection string:', mongoUrl);
  if (!mongoUrl) {
    throw new Error('MongoDB connection string is not defined');
  }

  if (!dbName) {
    throw new Error('MongoDB database name is not defined');
  }

  if (!collectionName) {
    throw new Error('MongoDB collection name is not defined');
  }

  for (let retry = 0; retry <= maxRetries; retry++) {
    try {
      client = new MongoClient(mongoUrl);
      await client.connect();
      logger.info('Connected to MongoDB');
      return client.db(dbName).collection(collectionName);
    } catch (error) {
      logger.error(`MongoDB connection attempt ${retry + 1} failed:`, error);
      if (retry < maxRetries) {
        // Wait for a short period before retrying
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  }
  throw new Error('Failed to connect to MongoDB after multiple retries');
}


/**
 * Retrieves the assumptions (inflation rate, life expectancy, and safe withdrawal rate) from the MongoDB collection.
 * If the assumptions are not found, it will return the default assumptions set by the admin.
 *
 * @param {object} req - The incoming HTTP request object.
 * @param {object} res - The outgoing HTTP response object.
 * @returns {Promise<void>} A Promise that resolves with the assumptions in JSON format, or rejects with an error.
 *
 * @throws Will throw an error if there is a problem connecting to the MongoDB database or fetching the assumptions.
 *
 * @example
 * // Response
 * {
 *   "inflationRate": 2.5,
 *   "lifeExpectancy": 85,
 *   "safeWithdrawalRate": 4
 * }
 */
/**
 * Retrieves the assumptions (admin view) - returns unencrypted data
 * @param {object} req - The incoming HTTP request object.
 * @param {object} res - The outgoing HTTP response object.
 * @returns {Promise<void>}
 */
async function getAssumptions(req, res) {
  try {
    const collection = await connectToDatabase();
    const assumptions = await collection.findOne({});
    
    if (!assumptions) {
      return res.status(404).json({
        success: false,
        error: 'No assumptions found in database. Please set default assumptions.'
      });
    }

    // Remove MongoDB _id field for cleaner response
    const { _id, ...assumptionsData } = assumptions;
    
    res.json({
      success: true,
      data: assumptionsData
    });
  } catch (error) {
    logger.error('Error fetching assumptions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch assumptions'
    });
  }
}


/**
 * Updates the assumptions (inflation rate, life expectancy, and safe withdrawal rate) in the MongoDB collection.
 *
 * @param {object} req - The incoming HTTP request object containing the assumptions data in the request body.
 * @param {object} res - The outgoing HTTP response object.
 * @returns {Promise<void>} A Promise that resolves with a JSON response indicating success or failure, or rejects with an error.
 *
 * @throws Will throw an error if the inflation rate is not a positive number or if the life expectancy is not between 1 and 100 years.
 *
 * @example
 * // Request body
 * {
 *   "inflationRate": 2.5,
 *   "lifeExpectancy": 85,
 *   "safeWithdrawalRate": 4
 * }
 *
 * // Response
 * {
 *   "message": "Assumptions updated successfully",
 *   "result": {
 *     "acknowledged": true,
 *     "modifiedCount": 0,
 *     "upsertedCount": 1,
 *     "upsertedId": ObjectId("6247e79f1234567890abcdef")
 *   }
 * }
 */
async function setAssumptions(req, res) {
  try {
    // Accept both encrypted and plain JSON requests
    let requestData = req.body;
    
    // If data is encrypted (has 'data' field), decrypt it
    if (req.body.data && typeof req.body.data === 'string') {
      const secret = process.env.ENCRYPTION_KEY;
      requestData = DecryptPayload(req.body.data, secret);
    }

    const { inflationRate, lifeExpectancy, safeWithdrawalRate, postRetirementReturn } = requestData;

    // Data validation
    if (inflationRate === undefined || inflationRate < 0) {
      return res.status(400).json({
        success: false,
        error: 'Inflation rate is required and must be a non-negative number'
      });
    }
    
    if (lifeExpectancy === undefined || lifeExpectancy <= 0 || lifeExpectancy > 150) {
      return res.status(400).json({
        success: false,
        error: 'Life expectancy must be between 1 and 150 years'
      });
    }

    if (safeWithdrawalRate !== undefined && (safeWithdrawalRate < 0 || safeWithdrawalRate > 100)) {
      return res.status(400).json({
        success: false,
        error: 'Safe withdrawal rate must be between 0 and 100 percent'
      });
    }

    if (postRetirementReturn !== undefined && (postRetirementReturn < 0 || postRetirementReturn > 1)) {
      return res.status(400).json({
        success: false,
        error: 'Post retirement return must be between 0 and 1 (decimal format)'
      });
    }

    // Prepare update data
    const updateData = {
      inflationRate,
      lifeExpectancy,
      safeWithdrawalRate: safeWithdrawalRate || 0.04, // Default 4%
      postRetirementReturn: postRetirementReturn || 0.07, // Default 7%
      updatedAt: new Date().toISOString()
    };

    const collection = await connectToDatabase();
    const result = await collection.updateOne(
      {},
      { $set: updateData },
      { upsert: true }
    );

    logger.info('Assumptions updated successfully:', updateData);

    res.json({
      success: true,
      message: 'Assumptions updated successfully',
      data: updateData,
      result: {
        acknowledged: result.acknowledged,
        modifiedCount: result.modifiedCount,
        upsertedCount: result.upsertedCount,
        upsertedId: result.upsertedId
      }
    });
  } catch (error) {
    logger.error('Error updating assumptions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update assumptions',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

/**
 * Retrieves the assumptions (inflation rate, life expectancy, and safe withdrawal rate) from the MongoDB collection.
 * If the assumptions are not found, it will return the default assumptions set by the admin.
 *
 * @param {object} req - The incoming HTTP request object.
 * @param {object} res - The outgoing HTTP response object.
 * @returns {Promise<void>} A Promise that resolves with the assumptions in JSON format, or rejects with an error.
 *
 * @throws Will throw an error if there is a problem connecting to the MongoDB database or fetching the assumptions.
 *
 * @example
 * // Response
 * {
 *   "inflationRate": 2.5,
 *   "lifeExpectancy": 85,
 *   "safeWithdrawalRate": 4
 * }
 */
async function getUserAssumptions(req, res) {
  try {
    // Returns plain JSON for easier integration
    // In the future, you might want to apply user-specific logic here
    const collection = await connectToDatabase();
    const assumptions = await collection.findOne({});
    
    if (!assumptions) {
      return res.status(404).json({
        success: false,
        error: 'No assumptions found in database. Using system defaults.',
        data: {
          inflationRate: 0.06,
          lifeExpectancy: 85,
          safeWithdrawalRate: 0.04,
          postRetirementReturn: 0.07
        }
      });
    }

    // Remove MongoDB _id field
    const { _id, ...assumptionsData } = assumptions;
    
    res.json({
      success: true,
      data: assumptionsData
    });
  } catch (error) {
    logger.error('Error fetching user assumptions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user assumptions'
    });
  }
}



/**
 * Retrieves the user assumptions (inflation rate, life expectancy, and safe withdrawal rate) from the MongoDB collection.
 * If the assumptions are not found, it will return the default assumptions set by the admin.
 *
 * @param {object} req - The incoming HTTP request object. Not used in this function.
 * @param {object} res - The outgoing HTTP response object. Not used in this function.
 * @returns {Promise<object>} A Promise that resolves with the user assumptions in JSON format, or rejects with an error.
 *
 * @throws Will throw an error if there is a problem connecting to the MongoDB database or fetching the assumptions.
 *
 * @example
 * // Response
 * {
 *   "inflationRate": 2.5,
 *   "lifeExpectancy": 85,
 *   "safeWithdrawalRate": 4
 * }
 */
async function getUserAssumptionsFromDB() {
  try {
    // For now, returning the same assumptions as admin
    // In the future, you might want to apply user-specific logic here
    const collection = await connectToDatabase();
    const assumptions = await collection.findOne({});
    return assumptions;
  } catch (error) {
    logger.error('Error fetching user assumptions:', error);
  }
}



module.exports = { getAssumptions, setAssumptions, getUserAssumptions, getUserAssumptionsFromDB};
