import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.js';
import { getDashboardSummary } from '../services/dashboardService.js';
import { getNotifications, getReportsSummary } from '../services/reportService.js';
import { getSettings, updatePassword, updateSettings } from '../services/settingsService.js';

export const dashboardRouter = Router();
dashboardRouter.get('/summary', async (_req, res, next) => {
  try {
    const data = await getDashboardSummary();
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

export const reportRouter = Router();
reportRouter.get('/summary', async (req, res, next) => {
  try {
    const data = await getReportsSummary(req.query.period);
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

export const notificationRouter = Router();
notificationRouter.get('/', async (_req, res, next) => {
  try {
    const data = await getNotifications();
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});
notificationRouter.patch('/read-all', (_req, res) => {
  res.status(200).json({ message: 'Semua notifikasi ditandai dibaca.' });
});

const updateSettingsSchema = z.object({
  storeName: z.string().trim().min(1).optional(),
  ownerName: z.string().trim().min(1).optional(),
  address: z.string().optional(),
  nearExpiryDays: z.coerce.number().int().min(1).max(365).optional(),
  showDashboardWarning: z.boolean().optional(),
  markNoExpiryItems: z.boolean().optional(),
  pickNearestBatchFirst: z.boolean().optional(),
  notifyInApp: z.boolean().optional(),
});

const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Kata sandi saat ini wajib diisi.'),
  newPassword: z.string().min(6, 'Kata sandi baru minimal 6 karakter.'),
});

export const settingsRouter = Router();
settingsRouter.get('/', async (req, res, next) => {
  try {
    const data = await getSettings(req.user.username);
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});
settingsRouter.put('/', validateBody(updateSettingsSchema), async (req, res, next) => {
  try {
    const updated = await updateSettings(req.user.username, req.body);
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
});
settingsRouter.put('/password', validateBody(updatePasswordSchema), async (req, res, next) => {
  try {
    const result = await updatePassword(req.user.id, req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});
