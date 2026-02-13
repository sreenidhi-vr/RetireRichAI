// Jest setup file
// This runs before each test suite

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.PORT = '37837';
process.env.MONGO_URI = 'mongodb://localhost:27017/Retirerich';
// DATABASE_URL is used by mongodb_microservice/config.js for RR Actions API
// Use the local MongoDB connection on port 27017
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || 'mongodb://localhost:27017/Retirerich';
process.env.JWT_SECRET = 'test_jwt_secret';
process.env.LOG_LEVEL = 'error';

// Suppress console logs during tests (optional)
// global.console = {
//   ...console,
//   log: jest.fn(),
//   info: jest.fn(),
//   warn: jest.fn(),
//   error: jest.fn(),
// };
