import { Router } from 'express';
import { getExpiryBatches, pullExpiredBatch } from '../services/expiryService.js';

const router = Router();

router.get('/batches', async (req, res, next) => {
  try {
    const data = await getExpiryBatches({
      status: req.query.status,
      search: req.query.search,
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

router.post('/batches/:batchId/pull', async (req, res, next) => {
  try {
    const result = await pullExpiredBatch(req.params.batchId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
