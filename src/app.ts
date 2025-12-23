import express, { Application } from 'express';
import cors from 'cors';
import { corsOptions } from './config/cors';
import { loggerMiddleware } from './middleware/logger.middleware';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

const app: Application = express();

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(loggerMiddleware);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Savior API está funcionando',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.get('/api/v1', (req, res) => {
  res.json({
    success: true,
    message: 'Bem-vindo à API Savior',
    version: '1.0.0',
  });
});

// Register module routes
import authRoutes from './modules/auth/auth.routes';
app.use('/api/v1/auth', authRoutes);

// Error handlers (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
