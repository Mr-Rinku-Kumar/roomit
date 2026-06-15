// backend/src/models/Room.js
import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  location: {
    floor: Number,
    wing: String,
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
  },
  bufferMinutes: {
    type: Number,
    default: 10,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Room', roomSchema);