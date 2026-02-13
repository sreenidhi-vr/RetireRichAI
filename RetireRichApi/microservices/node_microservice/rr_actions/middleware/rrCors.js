// rrCors.js - Strict CORS middleware for RR Actions API
const logger = require('../../helpers/logger');

/**
 * Strict CORS middleware for /v1/rr/* endpoints
 * - Uses RR_ACTIONS_CORS_ORIGIN environment variable (comma-separated allowlist)
 * - Defaults to deny-all in production if not set
 * - Allows localhost in development
 */
function strictRRCors(req, res, next) {
  const origin = req.headers.origin;
  const isProduction = process.env.NODE_ENV === 'production';
  const allowedOriginsEnv = process.env.RR_ACTIONS_CORS_ORIGIN;
  
  // Parse allowed origins from env (comma-separated)
  let allowedOrigins = [];
  if (allowedOriginsEnv) {
    allowedOrigins = allowedOriginsEnv.split(',').map(o => o.trim()).filter(Boolean);
  }
  
  // In development, allow localhost if no explicit allowlist
  if (!isProduction && allowedOrigins.length === 0) {
    allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:37836',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:37836'
    ];
  }
  
  // Check if origin is allowed
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-api-key, x-request-id');
    res.setHeader('Access-Control-Max-Age', '86400'); // 24 hours
    
    // Handle preflight
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
  } else if (isProduction && origin) {
    // In production, reject if origin not in allowlist
    logger.warn('CORS rejected for RR Actions', {
      origin,
      requestId: req.requestId,
      path: req.path
    });
    return res.status(403).json({
      status: 'error',
      message: 'CORS policy: Origin not allowed'
    });
  }
  
  next();
}

module.exports = { strictRRCors };
