const log4js = require('log4js');
const path = require('path');

// Configure log4js
log4js.configure({
  appenders: {
    console: { 
      type: 'console',
      layout: {
        type: 'pattern',
        pattern: '%[[%d{yyyy-MM-dd hh:mm:ss}] [%p] [%c]%] - %m'
      }
    },
    file: { 
      type: 'file', 
      filename: path.join(__dirname, '../../logs/app.log'),
      maxLogSize: 10485760, // 10MB
      backups: 3,
      compress: true,
      layout: {
        type: 'pattern',
        pattern: '[%d{yyyy-MM-dd hh:mm:ss}] [%p] [%c] - %m'
      }
    },
    error: {
      type: 'file',
      filename: path.join(__dirname, '../../logs/error.log'),
      maxLogSize: 10485760,
      backups: 3,
      compress: true,
      layout: {
        type: 'pattern',
        pattern: '[%d{yyyy-MM-dd hh:mm:ss}] [%p] [%c] - %m'
      }
    }
  },
  categories: {
    default: { 
      appenders: ['console', 'file'], 
      level: process.env.LOG_LEVEL || 'info' 
    },
    error: { 
      appenders: ['console', 'error'], 
      level: 'error' 
    }
  }
});

// Create logger instance
const logger = log4js.getLogger('app');

// Export logger methods
module.exports = {
  info: (message, ...args) => logger.info(message, ...args),
  warn: (message, ...args) => logger.warn(message, ...args),
  error: (message, ...args) => logger.error(message, ...args),
  debug: (message, ...args) => logger.debug(message, ...args),
  trace: (message, ...args) => logger.trace(message, ...args),
  
  // Export the raw logger for advanced usage
  getLogger: (category) => log4js.getLogger(category),
  
  // Graceful shutdown
  shutdown: () => {
    return new Promise((resolve) => {
      log4js.shutdown(resolve);
    });
  }
};
