export default () => ({
  port: parseInt(process.env.PORT, 10) || 4000,
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim()),
  authentication: {
    secret: process.env.JWT_SECRET || 'change-me-web-api-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
})
