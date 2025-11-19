// controllers/RoomController.ts
import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { RoomService } from '../services/RoomService';

export class RoomController {
  static async getAvailableRooms(req: Request, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ error: errors.array()[0].msg });
        return;
      }

      const { startTime, endTime } = req.query;

      const rooms = await RoomService.getAvailableRooms(
        new Date(startTime as string),
        new Date(endTime as string)
      );

      res.status(200).json(rooms);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }
}
