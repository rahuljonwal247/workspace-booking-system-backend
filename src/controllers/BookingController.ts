import { Request, Response } from 'express';
import { BookingService } from '../services/BookingService';
import { validationResult } from 'express-validator';

export class BookingController {
  /**
   * POST /api/bookings - Create a new booking
   */
  static async createBooking(req: Request, res: Response): Promise<void> {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ error: errors.array()[0].msg });
        return;
      }

      const { roomId, userName, startTime, endTime } = req.body;

      const booking = await BookingService.createBooking({
        roomId,
        userName,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
      });

      res.status(201).json(booking);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  /**
   * POST /api/bookings/:id/cancel - Cancel a booking
   */
  static async cancelBooking(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      await BookingService.cancelBooking(id);

      res.status(200).json({ message: 'Booking cancelled successfully' });
    } catch (error) {
      if (error instanceof Error) {
        const statusCode =
          error.message === 'Booking not found' ? 404 : 400;
        res.status(statusCode).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  /**
   * GET /api/bookings - Get all bookings (for debugging)
   */
  static async getAllBookings(req: Request, res: Response): Promise<void> {
    try {
      const bookings = await BookingService.getAllBookings();
      res.status(200).json(bookings);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}