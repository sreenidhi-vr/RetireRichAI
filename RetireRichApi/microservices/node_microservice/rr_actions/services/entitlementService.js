// entitlementService.js - Handles user entitlements, trial management, and subscription status
const { MongoClient } = require('mongodb');
const { mongoURI, dbName } = require('../../../mongodb_microservice/config.js');
const logger = require('../../helpers/logger');

let client = null;
let isConnecting = false;
const ENTITLEMENTS_COLLECTION = 'rr_entitlements';

// Trial duration: 30 days (1 month)
const TRIAL_DURATION_DAYS = 30;

/**
 * Tier enum
 */
const Tier = Object.freeze({
  BASIC: 'BASIC',
  ADVANCED: 'ADVANCED'
});

/**
 * Subscription status enum
 */
const SubscriptionStatus = Object.freeze({
  NONE: 'NONE',
  ACTIVE: 'ACTIVE',
  EXPIRED: 'EXPIRED'
});

/**
 * Get or create MongoDB client instance
 * @returns {Promise<MongoClient>} MongoDB client
 */
async function getMongoClient() {
  if (client && client.topology && client.topology.isConnected()) {
    return client;
  }

  // Prevent multiple simultaneous connection attempts
  if (isConnecting) {
    // Wait for the existing connection attempt to complete
    while (isConnecting) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return client;
  }

  try {
    isConnecting = true;
    client = new MongoClient(mongoURI, {
      maxPoolSize: 10,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    await client.connect();
    isConnecting = false;
    logger.info('Connected to MongoDB entitlements');
    return client;
  } catch (err) {
    isConnecting = false;
    logger.error('Error connecting to MongoDB:', err);
    throw err;
  }
}

/**
 * Connect to MongoDB entitlements collection
 * @returns {Promise<Collection>} MongoDB collection
 */
async function connectToEntitlements() {
  try {
    const mongoClient = await getMongoClient();
    return mongoClient.db(dbName).collection(ENTITLEMENTS_COLLECTION);
  } catch (err) {
    logger.error('Error connecting to MongoDB entitlements collection:', err);
    throw err;
  }
}

/**
 * Close MongoDB connection
 * @returns {Promise<void>}
 */
async function closeConnection() {
  try {
    if (client) {
      await client.close();
      client = null;
      logger.info('Closed MongoDB connection');
    }
  } catch (err) {
    logger.error('Error closing MongoDB connection:', err);
    throw err;
  }
}

/**
 * Get entitlement by userId
 * @param {string} userId - User ID
 * @returns {Promise<object|null>} Entitlement document or null
 */
async function getEntitlement(userId) {
  try {
    const collection = await connectToEntitlements();
    const entitlement = await collection.findOne({ userId });
    return entitlement;
  } catch (err) {
    logger.error(`Error fetching entitlement for userId ${userId}:`, err);
    throw err;
  }
}

/**
 * Create a new entitlement with trial
 * @param {string} userId - User ID
 * @returns {Promise<object>} Created entitlement document
 */
async function createTrialEntitlement(userId) {
  try {
    const now = new Date();
    const trialEndsAt = new Date(now.getTime() + TRIAL_DURATION_DAYS * 24 * 60 * 60 * 1000);
    
    const entitlement = {
      userId,
      tier: Tier.ADVANCED,
      trialStartedAt: now,
      trialEndsAt: trialEndsAt,
      subscriptionStatus: SubscriptionStatus.NONE,
      createdAt: now,
      updatedAt: now
    };

    const collection = await connectToEntitlements();
    await collection.insertOne(entitlement);
    
    logger.info(`Created trial entitlement for userId ${userId}, trial ends at ${trialEndsAt.toISOString()}`);
    return entitlement;
  } catch (err) {
    logger.error(`Error creating trial entitlement for userId ${userId}:`, err);
    throw err;
  }
}

/**
 * Check if user has access to advanced features
 * @param {string} userId - User ID
 * @returns {Promise<object>} Access result { hasAccess: boolean, entitlement: object, reason?: string }
 */
async function checkAdvancedAccess(userId) {
  try {
    let entitlement = await getEntitlement(userId);
    
    // If no entitlement exists, create trial
    if (!entitlement) {
      entitlement = await createTrialEntitlement(userId);
      return {
        hasAccess: true,
        entitlement,
        isNewTrial: true
      };
    }

    const now = new Date();
    
    // Check if subscription is active
    if (entitlement.subscriptionStatus === SubscriptionStatus.ACTIVE) {
      return {
        hasAccess: true,
        entitlement
      };
    }

    // Check if trial is still valid
    if (entitlement.trialEndsAt && now <= new Date(entitlement.trialEndsAt)) {
      return {
        hasAccess: true,
        entitlement
      };
    }

    // Trial expired and no active subscription
    return {
      hasAccess: false,
      entitlement,
      reason: 'Trial expired. Please subscribe to continue using Goals Planning.'
    };
  } catch (err) {
    logger.error(`Error checking advanced access for userId ${userId}:`, err);
    throw err;
  }
}

/**
 * Update entitlement subscription status
 * @param {string} userId - User ID
 * @param {string} subscriptionStatus - New subscription status
 * @returns {Promise<object>} Update result
 */
async function updateSubscriptionStatus(userId, subscriptionStatus) {
  try {
    const collection = await connectToEntitlements();
    const result = await collection.updateOne(
      { userId },
      {
        $set: {
          subscriptionStatus,
          updatedAt: new Date()
        }
      }
    );
    
    logger.info(`Updated subscription status for userId ${userId} to ${subscriptionStatus}`);
    return result;
  } catch (err) {
    logger.error(`Error updating subscription status for userId ${userId}:`, err);
    throw err;
  }
}

/**
 * Get entitlement status for a user
 * @param {string} userId - User ID
 * @returns {Promise<object>} Entitlement status
 */
async function getEntitlementStatus(userId) {
  try {
    const accessCheck = await checkAdvancedAccess(userId);
    
    const status = {
      userId,
      tier: accessCheck.entitlement.tier,
      hasAdvancedAccess: accessCheck.hasAccess,
      subscriptionStatus: accessCheck.entitlement.subscriptionStatus
    };

    if (accessCheck.entitlement.trialStartedAt) {
      status.trialStartedAt = accessCheck.entitlement.trialStartedAt;
      status.trialEndsAt = accessCheck.entitlement.trialEndsAt;
      
      const now = new Date();
      const trialEndsAt = new Date(accessCheck.entitlement.trialEndsAt);
      const daysRemaining = Math.max(0, Math.ceil((trialEndsAt - now) / (1000 * 60 * 60 * 24)));
      status.trialDaysRemaining = daysRemaining;
    }

    if (accessCheck.isNewTrial) {
      status.isNewTrial = true;
    }

    return status;
  } catch (err) {
    logger.error(`Error getting entitlement status for userId ${userId}:`, err);
    throw err;
  }
}

module.exports = {
  Tier,
  SubscriptionStatus,
  getEntitlement,
  createTrialEntitlement,
  checkAdvancedAccess,
  updateSubscriptionStatus,
  getEntitlementStatus,
  closeConnection,
  TRIAL_DURATION_DAYS
};
