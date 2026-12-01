import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/appError.js';

export function extractTokenFromRequest(req) {
  const cookieToken = req.cookies?.[env.cookieName];
  if (cookieToken) {
    return cookieToken;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }

  return null;
}

export function authMiddleware(req, _res, next) {
  const token = extractTokenFromRequest(req);

  if (!token) {
    return next(new AppError('Sesi tidak ditemukan. Silakan masuk terlebih dahulu.', 401));
  }

  try {
    const payload = jwt.verify(token, env.jwt.secret);
    req.user = {
      id: payload.sub,
      username: payload.username,
    };
    return next();
  } catch {
    return next(new AppError('Sesi tidak valid atau telah berakhir. Silakan masuk kembali.', 401));
  }
}
