import { Router } from 'express';
import { getStockHistory, getStockHistoryPeriods } from '../services/historyService.js';

const router = Router();

router.get('/periods', async (_req, res, next) => {
  try {
    const periods = await getStockHistoryPeriods();
    res.status(200).json(periods);
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const groups = await getStockHistory({
      period: req.query.period,
      type: req.query.type,
      search: req.query.search,
    });
    res.status(200).json(groups);
  } catch (error) {
    next(error);
  }
});

export default router;
