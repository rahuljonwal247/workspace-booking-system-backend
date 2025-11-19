import Booking, { BookingStatus, IBooking } from '../models/Booking';
import Room from '../models/Room';
import { PricingService } from './PricingService';
import { randomUUID } from 'crypto';

export interface CreateBookingDTO {
  roomId: string;
  userName: string;
  startTime: Date;
  endTime: Date;
}

export interface BookingResponse {
  bookingId: string;
  roomId: string;
  userName: string;
  totalPrice: number;
  status: BookingStatus;
  startTime: Date;
  endTime: Date;
}

export class BookingService {
  private static readonly MAX_DURATION_HOURS = 12;
  private static readonly CANCELLATION_HOURS_BEFORE = 2;

  /**
   * Validate booking time constraints
   */
  private static validateBookingTime(startTime: Date, endTime: Date): void {
    const now = new Date();

    if (startTime >= endTime) {
      throw new Error('Start time must be before end time');
    }

    if (startTime < now) {
      throw new Error('Cannot book in the past');
    }

    const durationHours = PricingService.calculateDuration(startTime, endTime);
    if (durationHours > this.MAX_DURATION_HOURS) {
      throw new Error(`Booking duration cannot exceed ${this.MAX_DURATION_HOURS} hours`);
    }
  }

  /**
   * Check for conflicting bookings in the same room
   * A conflict exists if the time ranges overlap
   */
  private static async checkConflict(
    roomId: string,
    startTime: Date,
    endTime: Date
  ): Promise<IBooking | null> {
    return await Booking.findOne({
      roomId,
      status: BookingStatus.CONFIRMED,
      $or: [
        // New booking starts during existing booking
        { startTime: { $lte: startTime }, endTime: { $gt: startTime } },
        // New booking ends during existing booking
        { startTime: { $lt: endTime }, endTime: { $gte: endTime } },
        // New booking completely contains existing booking
        { startTime: { $gte: startTime }, endTime: { $lte: endTime } },
      ],
    });
  }

  /**
   * Format conflict error message with readable time
   */
  private static formatConflictError(conflict: IBooking): string {
    const formatter = new Intl.DateTimeFormat('en-IN', {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    });

    const conflictStart = formatter.format(conflict.startTime);
    const conflictEnd = formatter.format(conflict.endTime);

    return `Room already booked from ${conflictStart} to ${conflictEnd}`;
  }

  /**
   * Create a new booking with conflict prevention and dynamic pricing
   */
  static async createBooking(dto: CreateBookingDTO): Promise<BookingResponse> {
    // Validate input times
    this.validateBookingTime(dto.startTime, dto.endTime);

    // Check if room exists
    const room = await Room.findOne({ roomId: dto.roomId });
    if (!room) {
      throw new Error('Room not found');
    }

    // Check for conflicts
    const conflict = await this.checkConflict(
      dto.roomId,
      dto.startTime,
      dto.endTime
    );

    if (conflict) {
      throw new Error(this.formatConflictError(conflict));
    }

    // Calculate dynamic price
    const totalPrice = PricingService.calculatePrice(
      dto.startTime,
      dto.endTime,
      room.baseHourlyRate
    );

    // Create booking
    const booking = new Booking({
      bookingId: randomUUID(),
      roomId: dto.roomId,
      userName: dto.userName,
      startTime: dto.startTime,
      endTime: dto.endTime,
      totalPrice,
      status: BookingStatus.CONFIRMED,
    });

    await booking.save();

    return {
      bookingId: booking.bookingId,
      roomId: booking.roomId,
      userName: booking.userName,
      totalPrice: booking.totalPrice,
      status: booking.status,
      startTime: booking.startTime,
      endTime: booking.endTime,
    };
  }

  /**
   * Cancel a booking if it's more than 2 hours before start time
   */
  static async cancelBooking(bookingId: string): Promise<void> {
    const booking = await Booking.findOne({ bookingId });

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new Error('Booking already cancelled');
    }

    const now = new Date();
    const hoursUntilStart =
      (booking.startTime.getTime() - now.getTime()) / (60 * 60 * 1000);

    if (hoursUntilStart <= this.CANCELLATION_HOURS_BEFORE) {
      throw new Error(
        `Cancellation allowed only if more than ${this.CANCELLATION_HOURS_BEFORE} hours before start time`
      );
    }

    booking.status = BookingStatus.CANCELLED;
    await booking.save();
  }

  /**
   * Get all bookings (for debugging/admin purposes)
   */
  static async getAllBookings(): Promise<IBooking[]> {
    return await Booking.find().sort({ startTime: -1 });
  }
}