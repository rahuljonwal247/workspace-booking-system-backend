import { Router } from 'express';
import { body } from 'express-validator';
import { BookingController } from '../controllers/BookingController';

const router = Router();

// Validation middleware for booking creation
const createBookingValidation = [
  body('roomId')
    .trim()
    .notEmpty()
    .withMessage('Room ID is required'),
  body('userName')
    .trim()
    .notEmpty()
    .withMessage('User name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('User name must be between 2 and 100 characters'),
  body('startTime')
    .notEmpty()
    .withMessage('Start time is required')
    .isISO8601()
    .withMessage('Invalid start time format'),
  body('endTime')
    .notEmpty()
    .withMessage('End time is required')
    .isISO8601()
    .withMessage('Invalid end time format'),
];

// Routes
router.post('/bookings', createBookingValidation, BookingController.createBooking);
router.post('/bookings/:id/cancel', BookingController.cancelBooking);
router.get('/bookings', BookingController.getAllBookings);

export default router;