import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { checkDatabaseConnection } from './config/db.js';
import { authMiddleware } from './middleware/authMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import { stockInRouter, stockOutRouter } from './routes/stockRoutes.js';
import expiryRoutes from './routes/expiryRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import {
  dashboardRouter,
  notificationRouter,
  reportRouter,
  settingsRouter,
} from './routes/generalRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

const corsOptions = {
  origin: [
    'http://localhost:5173',
    'https://sembako-track-affan-new.vercel.app',
    env.corsOrigin,
    env.corsVercel,
  ].filter(Boolean),
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(helmet());


app.use(express.json());
app.use(cookieParser());

app.get('/api/v1/health', async (_req, res, next) => {
  try {
    await checkDatabaseConnection();
    res.status(200).json({
      status: 'ok',
      database: 'postgresql',
    });
  } catch (error) {
    next(error);
  }
});

app.use('/api/v1/auth', authRoutes);

app.use('/api/v1/main-menu/dashboard', authMiddleware, dashboardRouter);
app.use('/api/v1/main-menu/data-barang', authMiddleware, productRoutes);
app.use('/api/v1/main-menu/barang-masuk', authMiddleware, stockInRouter);
app.use('/api/v1/main-menu/barang-keluar', authMiddleware, stockOutRouter);

app.use('/api/v1/pemantauan/kadaluwarsa', authMiddleware, expiryRoutes);
app.use('/api/v1/pemantauan/riwayat-stok', authMiddleware, historyRoutes);

app.use('/api/v1/lainnya/laporan', authMiddleware, reportRouter);
app.use('/api/v1/lainnya/pengaturan', authMiddleware, settingsRouter);

app.use('/api/v1/notifications', authMiddleware, notificationRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
