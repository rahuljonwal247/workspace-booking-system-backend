import mongoose, { Document, Schema } from 'mongoose';

export enum BookingStatus {
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
}

export interface IBooking extends Document {
  bookingId: string;
  roomId: string;
  userName: string;
  startTime: Date;
  endTime: Date;
  totalPrice: number;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
    },
    roomId: {
      type: String,
      required: true,
      ref: 'Room',
    },
    userName: {
      type: String,
      required: true,
      trim: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(BookingStatus),
      default: BookingStatus.CONFIRMED,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient conflict detection
BookingSchema.index({ roomId: 1, startTime: 1, endTime: 1, status: 1 });

// Index for analytics queries
BookingSchema.index({ status: 1, startTime: 1, endTime: 1 });

export default mongoose.model<IBooking>('Booking', BookingSchema);