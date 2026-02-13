// rrAuth.js - Authentication middleware for ChatGPT Actions API
// Supports API Key (current) and Bearer Token (future OAuth)
const { createDeniedResponse } = require('../utils/rrResponse');
const logger = require('../../helpers/logger');

/**
 * Middleware to verify authentication for RR Actions routes
 * Current: API Key via x-api-key header
 * Future: OAuth Bearer Token via Authorization header
 * 
 * OAUTH READINESS:
 * To enable OAuth in the future:
 * 1. Set RR_AUTH_MODE=oauth in environment
 * 2. Implement verifyBearerToken() function
 * 3. Configure OAuth provider (JWT validation, etc.)
 */
function verifyRRApiKey(req, res, next) {
  const authMode = process.env.RR_AUTH_MODE || 'api-key'; // default: api-key
  
  // Future: Support OAuth bearer tokens
  if (authMode === 'oauth') {
    return verifyBearerToken(req, res, next);
  }
  
  // Current: API Key authentication
  return verifyApiKey(req, res, next);
}

/**
 * API Key authentication (current implementation)
 * Checks for x-api-key header against RETIRERICH_API_KEY environment variable
 */
function verifyApiKey(req, res, next) {
  const apiKey = req.headers['x-api-key'];
  const validApiKey = process.env.RETIRERICH_API_KEY;

  // Check if API key is configured
  if (!validApiKey) {
    logger.error('RETIRERICH_API_KEY is not configured in environment variables', {
      requestId: req.requestId
    });
    return res.status(500).json(
      createDeniedResponse('API key authentication is not properly configured.', req.requestId)
    );
  }

  // Check if API key is provided
  if (!apiKey) {
    logger.warn('Request to RR Actions API without x-api-key header', {
      requestId: req.requestId,
      path: req.path
    });
    return res.status(401).json(
      createDeniedResponse('Unauthorized: API key is required. Please provide x-api-key header.', req.requestId)
    );
  }

  // Verify API key
  if (apiKey !== validApiKey) {
    logger.warn('Request to RR Actions API with invalid x-api-key', {
      requestId: req.requestId,
      path: req.path
    });
    return res.status(401).json(
      createDeniedResponse('Unauthorized: Invalid API key.', req.requestId)
    );
  }

  // API key is valid, proceed
  logger.debug('RR Actions API key authenticated successfully', {
    requestId: req.requestId
  });
  next();
}

/**
 * Bearer Token authentication (future OAuth implementation)
 * Stub for future OAuth support - validates JWT bearer tokens
 * 
 * TO IMPLEMENT:
 * 1. Extract token from Authorization: Bearer <token>
 * 2. Validate JWT signature and claims
 * 3. Check token expiration
 * 4. Extract user info from token (sub, email, etc.)
 * 5. Attach user context to req.user
 */
function verifyBearerToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    logger.warn('OAuth request without Bearer token', {
      requestId: req.requestId,
      path: req.path
    });
    return res.status(401).json(
      createDeniedResponse('Unauthorized: Bearer token is required.', req.requestId)
    );
  }
  
  // Extract token
  const token = authHeader.substring(7);
  
  // TODO: Implement JWT validation
  // Example implementation:
  // try {
  //   const jwt = require('jsonwebtoken');
  //   const decoded = jwt.verify(token, process.env.OAUTH_JWT_SECRET);
  //   req.user = {
  //     userId: decoded.sub,
  //     email: decoded.email,
  //     // ... other claims
  //   };
  //   next();
  // } catch (error) {
  //   logger.warn('Invalid OAuth token', { error: error.message, requestId: req.requestId });
  //   return res.status(401).json(
  //     createDeniedResponse('Unauthorized: Invalid or expired token.', req.requestId)
  //   );
  // }
  
  // For now, return not implemented
  logger.error('OAuth authentication not yet implemented', {
    requestId: req.requestId
  });
  return res.status(501).json(
    createDeniedResponse('OAuth authentication is not yet implemented. Please use API key authentication.', req.requestId)
  );
}

module.exports = { 
  verifyRRApiKey,
  verifyApiKey,
  verifyBearerToken
};
