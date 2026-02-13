// rrLogging.js - Structured logging middleware for RR Actions
const logger = require('../../helpers/logger');

/**
 * Middleware to log structured request/response information
 * - Logs method, path, status, latency, requestId
 * - NEVER logs request/response bodies (privacy)
 * - Logs after response is sent
 */
function structuredLogging(req, res, next) {
  const startTime = Date.now();
  
  // Capture original res.json to log after response
  const originalJson = res.json.bind(res);
  
  res.json = function (body) {
    const latencyMs = Date.now() - startTime;
    const statusCode = res.statusCode;
    
    // Structured log entry (no body data)
    const logEntry = {
      method: req.method,
      path: req.path,
      status: statusCode,
      latencyMs,
      requestId: req.requestId || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
      ip: req.ip || req.connection.remoteAddress
    };
    
    // Log based on status code
    if (statusCode >= 500) {
      logger.error('RR Actions request failed', logEntry);
    } else if (statusCode >= 400) {
      logger.warn('RR Actions request client error', logEntry);
    } else {
      logger.info('RR Actions request completed', logEntry);
    }
    
    return originalJson(body);
  };
  
  next();
}

module.exports = { structuredLogging };
