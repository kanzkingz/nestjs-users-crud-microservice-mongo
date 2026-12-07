export default () => ({
  port: parseInt(process.env.PORT, 10) || 4100,
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:3100')
    .split(',')
    .map((origin) => origin.trim()),
  authentication: {
    secret: process.env.JWT_SECRET || 'change-me-dashboard-api-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  },
})
