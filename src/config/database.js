require('dotenv').config();

const isProd = process.env.NODE_ENV === 'production';
const useSsl =
  process.env.DB_SSL === 'true' || Boolean(process.env.DATABASE_URL && isProd);

const baseConfig = {
  dialect: 'postgres',
  logging: false,
  define: {
    underscored: true,
    timestamps: true,
  },
};

if (process.env.DATABASE_URL) {
  baseConfig.url = process.env.DATABASE_URL;
  baseConfig.use_env_variable = 'DATABASE_URL';
} else {
  baseConfig.username = process.env.DB_USER || 'postgres';
  baseConfig.password = process.env.DB_PASSWORD || 'postgres';
  baseConfig.database = process.env.DB_NAME || 'ub_media_house';
  baseConfig.host = process.env.DB_HOST || 'localhost';
  baseConfig.port = parseInt(process.env.DB_PORT || '5432', 10);
}

if (useSsl) {
  baseConfig.dialectOptions = {
    ssl: { require: true, rejectUnauthorized: false },
  };
}

module.exports = {
  development: baseConfig,
  test: {
    ...baseConfig,
    database: process.env.DB_TEST_NAME || 'ub_media_house_test',
  },
  production: baseConfig,
};
