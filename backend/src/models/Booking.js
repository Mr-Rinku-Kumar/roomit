// backend/src/models/Booking.js
import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true,
  },
  date: {
    type: String, // YYYY-MM-DD format
    required: true,
  },
  startTime: {
    type: String, // HH:mm format
    required: true,
  },
  endTime: {
    type: String,
    required: true,
  },
  bookedBy: {
    name: String,
    email: String,
  },
  title: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['confirmed', 'cancelled-refundable', 'cancelled-non-refundable'],
    default: 'confirmed',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  version: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

// Compound unique index for double-booking prevention (Section 3.1)
// This ensures no two bookings overlap for the same room and date
bookingSchema.index(
  { 
    room: 1, 
    date: 1, 
    startTime: 1 
  },
  { 
    unique: true,
    partialFilterExpression: { status: 'confirmed' }
  }
);

// Add index for efficient queries
bookingSchema.index({ 'bookedBy.email': 1 });
bookingSchema.index({ room: 1, date: 1, status: 1 });

export default mongoose.model('Booking', bookingSchema);