//import CryptoJS from 'crypto-js';
const CryptoJS = require('crypto-js');


/**
 * Encrypts a payload using AES encryption.
 * @param {Object} data - The data to encrypt.
 * @param {string} secretKey - The encryption key.
 * @returns {string} The encrypted string.
 */
function EncryptPayload(data, secretKey) {
  if (!secretKey) throw new Error('Secret key is required for encryption.');
  return CryptoJS.AES.encrypt(JSON.stringify(data), secretKey).toString();
}

/**
 * Decrypts an encrypted payload.
 * @param {string} encryptedData - The encrypted string.
 * @param {string} secretKey - The encryption key.
 * @returns {Object} The decrypted object.
 */
function DecryptPayload(encryptedData, secretKey) {
  if (!secretKey) throw new Error('Secret key is required for decryption.');
  const bytes = CryptoJS.AES.decrypt(encryptedData, secretKey);
  const decryptedData = bytes.toString(CryptoJS.enc.Utf8);

  if (!decryptedData) throw new Error('Decryption failed. Invalid secret key or corrupted data.');

  return JSON.parse(decryptedData);
};

exports.EncryptPayload = EncryptPayload;
exports.DecryptPayload = DecryptPayload;

//module.exports = { EncryptPayload, DecryptPayload };