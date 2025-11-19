import Room from '../models/Room';
import Booking from '../models/Booking';

export class RoomService {
  static async getAvailableRooms(startTime: Date, endTime: Date) {
    if (endTime <= startTime) {
      throw new Error('End time must be greater than start time');
    }

    // Find all rooms
    const allRooms = await Room.find();

    // Get rooms that have conflicting bookings
    const conflictingBookings = await Booking.find({
      status: 'CONFIRMED',
      $or: [
        {
          startTime: { $lt: endTime },
          endTime: { $gt: startTime },
        },
      ],
    }).select('roomId');

    const busyRoomIds = conflictingBookings.map((b) => b.roomId);

    // Filter available rooms
    const availableRooms = allRooms.filter(
      (room) => !busyRoomIds.includes(room.roomId)
    );

    return availableRooms;
  }
}