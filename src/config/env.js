require('dotenv').config();

const isProd = process.env.NODE_ENV === 'production';
const appUrl =
  process.env.APP_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  'http://localhost:3000';

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: parseInt(process.env.PORT || '3000', 10),
  appUrl,
  jwtSecret:
    process.env.JWT_SECRET ||
    (isProd
      ? (() => {
          throw new Error('JWT_SECRET must be set in production');
        })()
      : 'dev_only_ub_media_house_secret_change_me'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'ub_admin_token',
  corsOrigin: process.env.CORS_ORIGIN || appUrl,
  maxUploadBytes: parseInt(process.env.MAX_UPLOAD_MB || '25', 10) * 1024 * 1024,
  db: {
    url: process.env.DATABASE_URL || null,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'ub_media_house',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    ssl: process.env.DB_SSL === 'true' || Boolean(process.env.DATABASE_URL && isProd),
  },
};
