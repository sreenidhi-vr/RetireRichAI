// rrSanitize.js - PII sanitization middleware for ChatGPT Actions API
const logger = require('../../helpers/logger');

/**
 * List of PII fields to detect and strip
 */
const PII_FIELDS = [
  'pan',
  'aadhaar',
  'aadhar',
  'accountNumber',
  'accountnumber',
  'ifsc',
  'address',
  'email',
  'phone',
  'mobile',
  'dob',
  'dateOfBirth',
  'dateofbirth',
  'ssn',
  'passport',
  'nationalId',
  'nationalid'
];

/**
 * Recursively scans an object for PII fields and returns list of detected fields
 * @param {object} obj - Object to scan
 * @param {Set} detectedFields - Set to accumulate detected field names
 * @param {string} prefix - Prefix for nested field names
 */
function detectPIIFields(obj, detectedFields = new Set(), prefix = '') {
  if (!obj || typeof obj !== 'object') {
    return detectedFields;
  }

  for (const key of Object.keys(obj)) {
    const lowerKey = key.toLowerCase();
    const fullKey = prefix ? `${prefix}.${key}` : key;

    // Check if this key is a PII field
    if (PII_FIELDS.includes(lowerKey)) {
      detectedFields.add(fullKey);
    }

    // Recursively check nested objects
    if (obj[key] && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
      detectPIIFields(obj[key], detectedFields, fullKey);
    } else if (Array.isArray(obj[key])) {
      // Check each item in array
      obj[key].forEach((item, index) => {
        if (item && typeof item === 'object') {
          detectPIIFields(item, detectedFields, `${fullKey}[${index}]`);
        }
      });
    }
  }

  return detectedFields;
}

/**
 * Recursively removes PII fields from an object
 * @param {object} obj - Object to sanitize
 * @returns {object} Sanitized object
 */
function removePIIFields(obj) {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => removePIIFields(item));
  }

  const sanitized = {};
  for (const key of Object.keys(obj)) {
    const lowerKey = key.toLowerCase();

    // Skip PII fields
    if (PII_FIELDS.includes(lowerKey)) {
      continue;
    }

    // Recursively sanitize nested objects
    if (obj[key] && typeof obj[key] === 'object') {
      sanitized[key] = removePIIFields(obj[key]);
    } else {
      sanitized[key] = obj[key];
    }
  }

  return sanitized;
}

/**
 * Middleware to sanitize PII from request body
 * Detects PII fields, adds warnings, and strips them from the request
 */
function sanitizePII(req, res, next) {
  if (!req.body || typeof req.body !== 'object') {
    return next();
  }

  // Detect PII fields in the request
  const detectedPII = detectPIIFields(req.body);

  if (detectedPII.size > 0) {
    const piiList = Array.from(detectedPII);
    logger.warn(`PII fields detected in RR Actions request: ${piiList.join(', ')}`);

    // Sanitize the request body
    req.body = removePIIFields(req.body);

    // Store warnings for the response
    req.piiWarnings = piiList.map(field => 
      `PII field '${field}' was detected and removed for privacy protection.`
    );

    logger.info('PII fields have been stripped from request');
  }

  next();
}

module.exports = { 
  sanitizePII,
  detectPIIFields,
  removePIIFields,
  PII_FIELDS
};
