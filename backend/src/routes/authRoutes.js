import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validate.js';
import { getCurrentSession, loginUser } from '../services/authService.js';
import { getLoginHighlights } from '../services/dashboardService.js';

const router = Router();

// Publik: hanya mengembalikan ringkasan yang ditampilkan di halaman masuk.
router.get('/login-highlights', async (_req, res, next) => {
  try {
    const data = await getLoginHighlights();
    res.set('Cache-Control', 'no-store').status(200).json(data);
  } catch (error) {
    next(error);
  }
});

const loginSchema = z.object({
  username: z
    .string({ error: 'Nama pengguna wajib diisi.' })
    .trim()
    .min(1, 'Nama pengguna wajib diisi.'),
  password: z
    .string({ error: 'Kata sandi wajib diisi.' })
    .min(1, 'Kata sandi wajib diisi.'),
  rememberMe: z.boolean().optional().default(true),
});

function buildCookieOptions(rememberMe) {
  const options = {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    path: '/',
  };

  if (rememberMe) {
    options.maxAge = 7 * 24 * 60 * 60 * 1000;
  }

  return options;
}

router.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const result = await loginUser(req.body);
    res.cookie(env.cookieName, result.token, buildCookieOptions(result.rememberMe));

    res.status(200).json({
      token: result.token,
      user: result.user,
      store: result.store,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    path: '/',
  });

  res.status(200).json({
    message: 'Berhasil keluar dari akun.',
  });
});

router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const session = await getCurrentSession(req.user.id);
    res.status(200).json(session);
  } catch (error) {
    next(error);
  }
});

export default router;
