import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { checkDatabaseConnection } from './config/db.js';
import { authMiddleware } from './middleware/authMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import stockRoutes from './routes/stockRoutes.js';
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

app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigin,
    credentials: true,
  })
);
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

app.use('/api/v1/dashboard', authMiddleware, dashboardRouter);
app.use('/api/v1/products', authMiddleware, productRoutes);
app.use('/api/v1/stock-transactions', authMiddleware, stockRoutes);
app.use('/api/v1/expiry', authMiddleware, expiryRoutes);
app.use('/api/v1/stock-history', authMiddleware, historyRoutes);
app.use('/api/v1/reports', authMiddleware, reportRouter);
app.use('/api/v1/notifications', authMiddleware, notificationRouter);
app.use('/api/v1/settings', authMiddleware, settingsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
