require('dotenv').config();
const app = require('./src/app');
const config = require('./src/config');
const logger = require('./src/services/logger');

const server = app.listen(config.port, config.host, () => {
  logger.info(`Fault-tolerant processor listening on http://${config.host}:${config.port} (${config.env})`);
});

server.timeout = config.timeoutMs;

process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});
