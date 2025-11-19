import Booking, { BookingStatus } from '../models/Booking';
import Room from '../models/Room';
import { PricingService } from './PricingService';

export interface RoomAnalytics {
  roomId: string;
  roomName: string;
  totalHours: number;
  totalRevenue: number;
}

export class AnalyticsService {
  /**
   * Generate analytics for all rooms within a date range
   * Only includes CONFIRMED bookings
   */
  static async getRoomAnalytics(
    fromDate: Date,
    toDate: Date
  ): Promise<RoomAnalytics[]> {
    // Fetch all confirmed bookings in the date range
    const bookings = await Booking.find({
      status: BookingStatus.CONFIRMED,
      $or: [
        // Booking starts within range
        { startTime: { $gte: fromDate, $lte: toDate } },
        // Booking ends within range
        { endTime: { $gte: fromDate, $lte: toDate } },
        // Booking spans entire range
        { startTime: { $lte: fromDate }, endTime: { $gte: toDate } },
      ],
    });

    // Group bookings by room
    const roomMap = new Map<string, { hours: number; revenue: number }>();

    for (const booking of bookings) {
      // Calculate overlap between booking and requested date range
      const overlapStart =
        booking.startTime > fromDate ? booking.startTime : fromDate;
      const overlapEnd = booking.endTime < toDate ? booking.endTime : toDate;

      const hours = PricingService.calculateDuration(overlapStart, overlapEnd);

      // Calculate proportional revenue for the overlapping period
      const totalBookingHours = PricingService.calculateDuration(
        booking.startTime,
        booking.endTime
      );
      const proportionalRevenue =
        (booking.totalPrice * hours) / totalBookingHours;

      const existing = roomMap.get(booking.roomId) || {
        hours: 0,
        revenue: 0,
      };
      roomMap.set(booking.roomId, {
        hours: existing.hours + hours,
        revenue: existing.revenue + proportionalRevenue,
      });
    }

    // Fetch room details and format response
    const analytics: RoomAnalytics[] = [];

    for (const [roomId, data] of roomMap.entries()) {
      const room = await Room.findOne({ roomId });
      if (room) {
        analytics.push({
          roomId,
          roomName: room.name,
          totalHours: Math.round(data.hours * 10) / 10, // Round to 1 decimal
          totalRevenue: Math.round(data.revenue),
        });
      }
    }

    // Sort by revenue (descending)
    return analytics.sort((a, b) => b.totalRevenue - a.totalRevenue);
  }
}