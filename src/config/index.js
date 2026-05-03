const config = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT ? Number(process.env.PORT) : 3000,
  host: process.env.HOST || '0.0.0.0',
  bodyLimit: process.env.BODY_LIMIT || '1mb',
  timeoutMs: process.env.TIMEOUT_MS ? Number(process.env.TIMEOUT_MS) : 30000,
  logLevel: process.env.LOG_LEVEL || 'info',
  logFormat: process.env.LOG_FORMAT || 'json',
  storageType: process.env.STORAGE_TYPE || 'memory',
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  apiKey: process.env.API_KEY,
  metricsEnabled: process.env.METRICS_ENABLED === 'true',
  healthCheckInterval: process.env.HEALTH_CHECK_INTERVAL ? Number(process.env.HEALTH_CHECK_INTERVAL) : 30000
};

module.exports = config;
