// backend/src/routes/rooms.js
import express from 'express';
import Room from '../models/Room.js';
import Booking from '../models/Booking.js';
import { generateTimeSlots, checkSlotAvailability } from '../utils/bookingUtils.js';

const router = express.Router();

// GET /api/rooms - list all rooms
router.get('/', async (req, res) => {
  try {
    const rooms = await Room.find().sort({ location: 1 });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/rooms/:id/availability?date=YYYY-MM-DD
router.get('/:id/availability', async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;
    
    if (!date) {
      return res.status(400).json({ error: 'Date parameter is required' });
    }
    
    const room = await Room.findById(id);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    
    // Get all confirmed bookings for this room on this date
    const bookings = await Booking.find({
      room: id,
      date: date,
      status: 'confirmed',
    });
    
    // Generate time slots (9 AM to 9 PM, 30-min intervals)
    const timeSlots = generateTimeSlots('09:00', '21:00', 30);
    
    // Check availability for each slot
    const availability = timeSlots.map(slot => ({
      ...slot,
      available: checkSlotAvailability(slot.startTime, slot.endTime, bookings, room.bufferMinutes),
    }));
    
    res.json({
      room,
      date,
      slots: availability,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;