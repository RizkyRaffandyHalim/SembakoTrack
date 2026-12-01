import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.js';
import {
  archiveProduct,
  createProduct,
  listProducts,
  searchProducts,
  updateProduct,
} from '../services/productService.js';
import { getProductDetail } from '../services/productDetailService.js';
import { getProductBatches } from '../services/stockOutService.js';

const router = Router();

const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Nama barang wajib diisi.'),
  code: z.string().trim().optional(),
  category: z.string().trim().min(1, 'Kategori wajib diisi.'),
  unit: z.string().trim().min(1, 'Satuan wajib diisi.'),
  initialStock: z.coerce.number().int().min(0).optional().default(0),
  expiryDate: z.string().nullable().optional(),
});

const updateProductSchema = z.object({
  name: z.string().trim().min(1, 'Nama barang wajib diisi.').optional(),
  code: z.string().trim().optional(),
  category: z.string().trim().min(1, 'Kategori wajib diisi.').optional(),
  unit: z.string().trim().min(1, 'Satuan wajib diisi.').optional(),
});

router.get('/search', async (req, res, next) => {
  try {
    const items = await searchProducts(req.query.q || '', req.query.limit || 6);
    res.status(200).json(items);
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const data = await listProducts({
      category: req.query.category,
      status: req.query.status,
      search: req.query.search,
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

router.post('/', validateBody(createProductSchema), async (req, res, next) => {
  try {
    const created = await createProduct(req.body);
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

router.get('/:id/batches', async (req, res, next) => {
  try {
    const availableOnly = req.query.availableOnly !== 'false';
    const data = await getProductBatches(req.params.id, availableOnly);
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const detail = await getProductDetail(req.params.id);
    res.status(200).json(detail);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', validateBody(updateProductSchema), async (req, res, next) => {
  try {
    const updated = await updateProduct(req.params.id, req.body);
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const result = await archiveProduct(req.params.id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
