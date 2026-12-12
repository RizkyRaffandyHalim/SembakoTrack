import dotenv from 'dotenv';

dotenv.config();

const parseNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const parseBoolean = (value, fallback = false) => {
  if (value === undefined) return fallback;
  return String(value).toLowerCase() === 'true';
};

const isProduction = process.env.NODE_ENV === 'production';
const jwtSecret = process.env.JWT_SECRET || '';

if (jwtSecret.length < 32) {
  throw new Error('JWT_SECRET wajib diatur dengan minimal 32 karakter.');
}

export const env = {
  port: parseNumber(process.env.PORT, 8000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  db: {
    connectionString: process.env.DATABASE_URL || '',
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseNumber(process.env.DB_PORT, 5432),
    name: process.env.DB_NAME || 'sembakotrack',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD ?? '',
    ssl: parseBoolean(process.env.DB_SSL, false),
  },
  jwt: {
    secret: jwtSecret,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  cookieName: process.env.COOKIE_NAME || 'sembakotrack_token',
  nearExpiryDays: parseNumber(process.env.NEAR_EXPIRY_DAYS, 30),
};
