// rrResponse.js - Standard response envelope for ChatGPT Actions API

/**
 * Status enum for RR Actions API responses
 */
const RRStatus = Object.freeze({
  OK: 'OK',
  NEEDS_INPUT: 'NEEDS_INPUT',
  DENIED: 'DENIED',
  UPGRADE_REQUIRED: 'UPGRADE_REQUIRED',
  ERROR: 'ERROR'
});

/**
 * Standard disclaimer for all RR Actions API responses
 */
const STANDARD_DISCLAIMER = 'Educational estimate (India/INR). Not investment advice. Consult a SEBI-registered adviser for personalized advice.';

/**
 * Creates a standard response envelope for RR Actions API
 * @param {string} status - Response status (OK, NEEDS_INPUT, DENIED, UPGRADE_REQUIRED, ERROR)
 * @param {object} data - Response data
 * @param {string[]} missingFields - Array of missing required fields
 * @param {string[]} messages - Array of status messages
 * @param {string[]} warnings - Array of warning messages
 * @param {string} requestId - Optional request correlation ID
 * @returns {object} Standard response envelope
 */
function createRRResponse(status, data = {}, missingFields = [], messages = [], warnings = [], requestId = null) {
  const response = {
    status,
    missingFields,
    messages,
    warnings,
    disclaimer: STANDARD_DISCLAIMER,
    data
  };
  
  // Add requestId if provided (for error tracking)
  if (requestId) {
    response.requestId = requestId;
  }
  
  return response;
}

/**
 * Creates an OK response
 * @param {object} data - Response data
 * @param {string[]} warnings - Optional warnings
 * @param {string} requestId - Optional request correlation ID
 * @returns {object} OK response envelope
 */
function createOKResponse(data, warnings = [], requestId = null) {
  return createRRResponse(RRStatus.OK, data, [], [], warnings, requestId);
}

/**
 * Creates a NEEDS_INPUT response
 * @param {string[]} missingFields - Array of missing required fields
 * @param {string[]} messages - Informational messages
 * @param {string} requestId - Optional request correlation ID
 * @returns {object} NEEDS_INPUT response envelope
 */
function createNeedsInputResponse(missingFields, messages = [], requestId = null) {
  return createRRResponse(
    RRStatus.NEEDS_INPUT,
    {},
    missingFields,
    messages.length > 0 ? messages : ['Required fields are missing. Please provide the missing information.'],
    [],
    requestId
  );
}

/**
 * Creates a DENIED response
 * @param {string} message - Denial reason
 * @param {string} requestId - Optional request correlation ID
 * @returns {object} DENIED response envelope
 */
function createDeniedResponse(message, requestId = null) {
  return createRRResponse(
    RRStatus.DENIED,
    {},
    [],
    [message],
    [],
    requestId
  );
}

/**
 * Creates an ERROR response
 * @param {string} message - Error message
 * @param {string} requestId - Optional request correlation ID
 * @returns {object} ERROR response envelope
 */
function createErrorResponse(message, requestId = null) {
  return createRRResponse(
    RRStatus.ERROR,
    {},
    [],
    [message],
    [],
    requestId
  );
}

/**
 * Creates an UPGRADE_REQUIRED response
 * @param {string} message - Upgrade message
 * @param {object} data - Optional data (e.g., entitlement info)
 * @param {string} requestId - Optional request correlation ID
 * @returns {object} UPGRADE_REQUIRED response envelope
 */
function createUpgradeRequiredResponse(message, data = {}, requestId = null) {
  return createRRResponse(
    RRStatus.UPGRADE_REQUIRED,
    data,
    [],
    [message],
    [],
    requestId
  );
}

/**
 * Send success response (for standard REST API, not RR Actions format)
 * @param {object} res - Express response object
 * @param {object} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code (default: 200)
 */
function sendSuccess(res, data, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    status: 'success',
    message,
    data
  });
}

/**
 * Send error response (for standard REST API, not RR Actions format)
 * @param {object} res - Express response object
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code (default: 500)
 */
function sendError(res, message = 'An error occurred', statusCode = 500) {
  return res.status(statusCode).json({
    status: 'error',
    message
  });
}

/**
 * Send validation error response (for standard REST API, not RR Actions format)
 * @param {object} res - Express response object
 * @param {array} errors - Array of validation errors
 * @param {number} statusCode - HTTP status code (default: 400)
 */
function sendValidationError(res, errors, statusCode = 400) {
  return res.status(statusCode).json({
    status: 'error',
    message: 'Validation failed',
    errors: errors.map(err => ({
      field: err.path ? err.path.join('.') : 'unknown',
      message: err.message
    }))
  });
}

module.exports = {
  RRStatus,
  STANDARD_DISCLAIMER,
  createRRResponse,
  createOKResponse,
  createNeedsInputResponse,
  createDeniedResponse,
  createErrorResponse,
  createUpgradeRequiredResponse,
  sendSuccess,
  sendError,
  sendValidationError
};
