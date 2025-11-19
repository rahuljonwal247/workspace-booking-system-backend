// routes/room.routes.ts
import { Router } from 'express';
import { query } from 'express-validator';
import { RoomController } from '../controllers/RoomController';

const router = Router();

const availableRoomsValidation = [
  query('startTime')
    .notEmpty()
    .withMessage('Start time is required')
    .isISO8601()
    .withMessage('Invalid start time format'),
  query('endTime')
    .notEmpty()
    .withMessage('End time is required')
    .isISO8601()
    .withMessage('Invalid end time format'),
];

router.get(
  '/rooms/available',
  availableRoomsValidation,
  RoomController.getAvailableRooms
);

export default router;
