import { Router } from 'express';
import { query } from 'express-validator';
import { AnalyticsController } from '../controllers/AnalyticsController';

const router = Router();

// Validation middleware for analytics query
const analyticsValidation = [
  query('from')
    .notEmpty()
    .withMessage('From date is required')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('From date must be in YYYY-MM-DD format'),
  query('to')
    .notEmpty()
    .withMessage('To date is required')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('To date must be in YYYY-MM-DD format'),
];

// Routes
router.get('/analytics', analyticsValidation, AnalyticsController.getAnalytics);

export default router;