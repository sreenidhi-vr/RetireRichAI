// rrCorrelation.js - Correlation ID middleware for request tracing
const { v4: uuidv4 } = require('uuid');

/**
 * Middleware to add correlation ID to all RR Actions requests
 * - Uses incoming x-request-id header if present
 * - Generates new UUID if not present
 * - Attaches to req.requestId and res.setHeader
 */
function addCorrelationId(req, res, next) {
  // Use incoming x-request-id or generate new UUID
  const requestId = req.headers['x-request-id'] || uuidv4();
  
  // Attach to request for use in controllers/services
  req.requestId = requestId;
  
  // Add to response headers
  res.setHeader('x-request-id', requestId);
  
  next();
}

module.exports = { addCorrelationId };
