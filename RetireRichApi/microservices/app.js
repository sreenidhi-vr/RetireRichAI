require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const app = express();
const logger = require('./node_microservice/helpers/logger');

// Security middleware - helmet
app.use(helmet({
  contentSecurityPolicy: false, // Allow Swagger UI to work
}));

// Body parser with size limit
app.use(express.json({ limit: '200kb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000, // 1 minute default
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 60, // 60 requests per minute
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// CORS middleware (existing)
const corsMiddleware = require('./node_microservice/helpers/corsMiddleware.js');
app.use(corsMiddleware);

// Import routes
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger/swagger.json');
const rrRoutes = require('./node_microservice/rr_actions/routes/rrRoutes.js');
const retirementCalculatorRoutes = require('./node_microservice/rr_actions/routes/retirementCalculatorRoutes.js');
const assumptionRoutes = require('./node_microservice/routes/assumptionRoute.js');

// Mount routes
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Mount ChatGPT Actions API routes (includes calculators at /v1/rr/calculators/*)
app.use('/v1/rr', rrRoutes);

// Mount Retirement Calculator routes (backward compatibility)
app.use('/api/v1/rr/retirement', retirementCalculatorRoutes);

// Mount Assumptions Management routes
app.use('/api/v1/assumptions', assumptionRoutes);

/**
 * Health check endpoint
 * @returns Status Ok determining service is up.
 */
app.get('/api/healthcheck', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Service is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// 404 handler
app.use((req, res) => {
  logger.warn(`404 Not Found: ${req.method} ${req.url}`);
  res.status(404).json({
    status: 'error',
    message: 'Route not found',
    path: req.url
  });
});

// Centralized error handler middleware
app.use((err, req, res, next) => {
  // Log error (without sensitive data)
  logger.error(`Error: ${err.message}`, {
    method: req.method,
    url: req.url,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });

  // Don't expose internal error details in production
  const status = err.status || err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' && status === 500
    ? 'Internal server error'
    : err.message;

  res.status(status).json({
    status: 'error',
    message: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Server startup - only start server if not in test mode
// In test mode, supertest will handle the server lifecycle
if (process.env.NODE_ENV !== 'test') {
  const port = process.env.PORT || 37836;
  const server = app.listen(port, () => {
    logger.info(`RetireRich Backend API listening on port ${port}`);
    logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.info(`Swagger documentation available at http://localhost:${port}/api-docs`);
  });

  // Graceful shutdown handling
  const gracefulShutdown = async (signal) => {
    logger.info(`${signal} received. Starting graceful shutdown...`);
    
    server.close(async () => {
      logger.info('HTTP server closed');
      
      // Close logger
      await logger.shutdown();
      
      process.exit(0);
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  // Handle uncaught exceptions
  process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception:', err);
    process.exit(1);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
  });
}

module.exports = app;
