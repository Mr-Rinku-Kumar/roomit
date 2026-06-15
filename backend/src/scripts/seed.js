// backend/src/scripts/seed.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Room from '../models/Room.js';
import Booking from '../models/Booking.js';

dotenv.config();

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Clear existing
    await Room.deleteMany({});
    await Booking.deleteMany({});
    
    // Add rooms
    const rooms = await Room.create([
      { name: 'Conference Room A', location: { floor: 1, wing: 'East' }, capacity: 12, bufferMinutes: 15 },
      { name: 'Meeting Room B', location: { floor: 2, wing: 'West' }, capacity: 6, bufferMinutes: 5 },
      { name: 'Board Room C', location: { floor: 3, wing: 'North' }, capacity: 20, bufferMinutes: 30 },
      { name: 'Training Room D', location: { floor: 1, wing: 'South' }, capacity: 15, bufferMinutes: 10 }
    ]);
    
    console.log(`${rooms.length} rooms added`);
    
    await mongoose.disconnect();
    console.log('Seed done!');
    
  } catch(error) {
    console.error('Error:', error.message);
  }
}

seed();