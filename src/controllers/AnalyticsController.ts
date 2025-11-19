import { Request, Response } from 'express';
import { AnalyticsService } from '../services/AnalyticsService';
import { validationResult } from 'express-validator';

export class AnalyticsController {
  /**
   * GET /api/analytics?from=YYYY-MM-DD&to=YYYY-MM-DD
   * Get room utilization and revenue analytics
   */
  static async getAnalytics(req: Request, res: Response): Promise<void> {
    try {
      // Validate query parameters
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ error: errors.array()[0].msg });
        return;
      }

      const { from, to } = req.query;

      // Parse dates (set time to start/end of day)
      const fromDate = new Date(from as string);
      fromDate.setHours(0, 0, 0, 0);

      const toDate = new Date(to as string);
      toDate.setHours(23, 59, 59, 999);

      if (fromDate > toDate) {
        res.status(400).json({ error: 'From date must be before to date' });
        return;
      }

      const analytics = await AnalyticsService.getRoomAnalytics(
        fromDate,
        toDate
      );

      res.status(200).json(analytics);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }
}