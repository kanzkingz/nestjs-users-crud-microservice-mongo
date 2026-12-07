export default () => ({
  port: parseInt(process.env.PORT, 10) || 3003,
  authentication: {
    hashSize: 10,
  },
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017',
    dbName: process.env.DB_NAME || 'crud-users',
  },
  seed: {
    username: process.env.SEED_ADMIN_USERNAME || 'superadmin',
    password: process.env.SEED_ADMIN_PASSWORD || 'superadmin1234',
  },
})
