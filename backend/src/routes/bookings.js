// backend/src/routes/bookings.js
import express from 'express';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import { 
  validateOverlap, 
  calculateRefundStatus, 
  validateSlotsConsecutive,
  validateNoOverlapWithExisting,
  getUserDailyBookingMinutes,
  validateDailyQuota
} from '../utils/bookingUtils.js';

const router = express.Router();

// POST /api/bookings - create booking for one or more consecutive slots
router.post('/', async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { roomId, date, slots, bookedBy, title } = req.body;
    
    // Validate input
    if (!roomId || !date || !slots || !slots.length || !bookedBy || !bookedBy.email || !title) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Validate slots are consecutive
    if (!validateSlotsConsecutive(slots)) {
      return res.status(400).json({ error: 'Slots must be consecutive' });
    }
    
    const startTime = slots[0];
    const endTime = slots[slots.length - 1];
    
    // CRITICAL FIX: Validate that endTime is after startTime
    if (startTime >= endTime) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }
    
    // Validate time format (HH:mm)
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
      return res.status(400).json({ error: 'Invalid time format. Use HH:mm' });
    }
    
    // Get room with buffer
    const room = await Room.findById(roomId).session(session);
    if (!room) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ error: 'Room not found' });
    }
    
    // Check for overlapping bookings with transaction
    const hasOverlap = await validateNoOverlapWithExisting(
      roomId, date, startTime, endTime, room.bufferMinutes || 0, session
    );
    
    if (hasOverlap) {
      await session.abortTransaction();
      session.endSession();
      return res.status(409).json({ error: 'Time slot conflicts with existing booking' });
    }
    
    // Check daily quota (Section 4.5) - Max 4 hours per day
    const currentDailyMinutes = await getUserDailyBookingMinutes(bookedBy.email, date, session);
    const requestedMinutes = validateOverlap(startTime, endTime);
    
    if (!validateDailyQuota(currentDailyMinutes, requestedMinutes)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(409).json({ 
        error: 'Daily booking quota exceeded (max 4 hours per day)',
        currentHours: currentDailyMinutes / 60,
        requestedHours: requestedMinutes / 60,
        maxHours: 4
      });
    }
    
    // Create booking
    const booking = new Booking({
      room: roomId,
      date,
      startTime,
      endTime,
      bookedBy: {
        name: bookedBy.name,
        email: bookedBy.email
      },
      title,
      status: 'confirmed',
      version: 0,
    });
    
    await booking.save({ session });
    await session.commitTransaction();
    session.endSession();
    
    // Populate room info for response
    const populatedBooking = await Booking.findById(booking._id).populate('room');
    
    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking: populatedBooking
    });
    
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    
    // Handle duplicate key error from unique index (Section 3.1)
    if (error.code === 11000) {
      return res.status(409).json({ 
        error: 'Time slot already booked - concurrency conflict',
        code: 'DUPLICATE_BOOKING'
      });
    }
    
    console.error('Booking creation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/bookings?email=user@example.com
router.get('/', async (req, res) => {
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ error: 'Email parameter is required' });
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }
    
    const bookings = await Booking.find({ 'bookedBy.email': email })
      .populate('room')
      .sort({ date: 1, startTime: 1 });
    
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/bookings/:id - Get single booking
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('room');
    
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/bookings/:id/cancel
router.patch('/:id/cancel', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('room');
    
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    if (booking.status !== 'confirmed') {
      return res.status(400).json({ error: 'Booking already cancelled' });
    }
    
    // Calculate refund status based on server time (Section 3.2)
    const refundStatus = calculateRefundStatus(booking.date, booking.startTime);
    
    booking.status = refundStatus;
    await booking.save();
    
    res.json({
      success: true,
      message: `Booking cancelled (${refundStatus === 'cancelled-refundable' ? 'refundable' : 'non-refundable'})`,
      booking,
      refundEligible: refundStatus === 'cancelled-refundable',
      cancelledAt: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ error: error.message });
  }
});

// Extended: Reschedule with optimistic locking (Section 4.4)
router.patch('/:id/reschedule', async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { id } = req.params;
    const { newDate, newStartTime, newEndTime, version } = req.body;
    
    // Validate input
    if (!newDate || !newStartTime || !newEndTime) {
      return res.status(400).json({ error: 'Missing required fields for reschedule' });
    }
    
    // Validate time format
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(newStartTime) || !timeRegex.test(newEndTime)) {
      return res.status(400).json({ error: 'Invalid time format. Use HH:mm' });
    }
    
    // Validate end time after start time
    if (newStartTime >= newEndTime) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }
    
    // Find existing booking with optimistic locking
    const existingBooking = await Booking.findById(id).session(session);
    
    if (!existingBooking) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    // Check version for optimistic locking
    if (existingBooking.version !== version) {
      await session.abortTransaction();
      session.endSession();
      return res.status(409).json({ 
        error: 'Booking was modified. Please refresh and try again.',
        currentVersion: existingBooking.version,
        providedVersion: version
      });
    }
    
    if (existingBooking.status !== 'confirmed') {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ error: 'Only confirmed bookings can be rescheduled' });
    }
    
    const room = await Room.findById(existingBooking.room).session(session);
    if (!room) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ error: 'Room not found' });
    }
    
    // Check if new slot is available (excluding current booking)
    const hasConflict = await validateNoOverlapWithExisting(
      existingBooking.room, newDate, newStartTime, newEndTime, room.bufferMinutes || 0, session, id
    );
    
    if (hasConflict) {
      await session.abortTransaction();
      session.endSession();
      return res.status(409).json({ error: 'New time slot conflicts with existing booking' });
    }
    
    // Check daily quota for new date
    const currentDailyMinutes = await getUserDailyBookingMinutes(
      existingBooking.bookedBy.email, 
      newDate, 
      session
    );
    const requestedMinutes = validateOverlap(newStartTime, newEndTime);
    
    // Subtract old booking minutes if same date
    let adjustedMinutes = currentDailyMinutes;
    if (newDate === existingBooking.date) {
      const oldMinutes = validateOverlap(existingBooking.startTime, existingBooking.endTime);
      adjustedMinutes = currentDailyMinutes - oldMinutes;
    }
    
    if (!validateDailyQuota(adjustedMinutes, requestedMinutes)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(409).json({ 
        error: 'Reschedule would exceed daily booking quota (max 4 hours per day)'
      });
    }
    
    // Update booking
    existingBooking.date = newDate;
    existingBooking.startTime = newStartTime;
    existingBooking.endTime = newEndTime;
    existingBooking.version += 1;
    
    await existingBooking.save({ session });
    await session.commitTransaction();
    session.endSession();
    
    const populatedBooking = await Booking.findById(id).populate('room');
    
    res.json({
      success: true,
      message: 'Booking rescheduled successfully',
      booking: populatedBooking
    });
    
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error('Reschedule error:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/bookings/:id - Permanent delete (admin only, optional)
router.delete('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    await booking.deleteOne();
    
    res.json({
      success: true,
      message: 'Booking permanently deleted'
    });
    
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;