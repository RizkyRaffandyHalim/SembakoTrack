import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.js';
import { getTodayStockIn, recordStockIn } from '../services/stockInService.js';
import { getTodayStockOut, recordStockOut } from '../services/stockOutService.js';

const router = Router();

const stockInSchema = z.object({
  productId: z.union([z.string().min(1), z.number().int().positive()]),
  quantity: z.coerce.number().int().positive('Jumlah masuk harus lebih dari 0.'),
  entryDate: z.string().nullable().optional(),
  expiryDate: z.string().nullable().optional(),
  hasNoExpiry: z.boolean().optional().default(false),
  note: z.string().optional().default(''),
});

const stockOutSchema = z.object({
  productId: z.union([z.string().min(1), z.number().int().positive()]),
  batchId: z.coerce.number().int().positive().nullable().optional(),
  quantity: z.coerce.number().int().positive('Jumlah keluar harus lebih dari 0.'),
  reason: z.enum(['Terjual', 'Kadaluwarsa', 'Rusak']).optional().default('Terjual'),
  exitDate: z.string().nullable().optional(),
  note: z.string().optional().default(''),
});

export const stockInRouter = Router();
stockInRouter.post('/', validateBody(stockInSchema), async (req, res, next) => {
  try {
    const result = await recordStockIn(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

stockInRouter.get('/today', async (_req, res, next) => {
  try {
    const items = await getTodayStockIn();
    res.status(200).json(items);
  } catch (error) {
    next(error);
  }
});

export const stockOutRouter = Router();
stockOutRouter.post('/', validateBody(stockOutSchema), async (req, res, next) => {
  try {
    const result = await recordStockOut(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

stockOutRouter.get('/today', async (_req, res, next) => {
  try {
    const items = await getTodayStockOut();
    res.status(200).json(items);
  } catch (error) {
    next(error);
  }
});

router.post('/in', validateBody(stockInSchema), async (req, res, next) => {
  try {
    const result = await recordStockIn(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/in/today', async (_req, res, next) => {
  try {
    const items = await getTodayStockIn();
    res.status(200).json(items);
  } catch (error) {
    next(error);
  }
});

router.post('/out', validateBody(stockOutSchema), async (req, res, next) => {
  try {
    const result = await recordStockOut(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/out/today', async (_req, res, next) => {
  try {
    const items = await getTodayStockOut();
    res.status(200).json(items);
  } catch (error) {
    next(error);
  }
});

export default router;
