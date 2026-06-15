// backend/src/utils/bookingUtils.js
import Booking from '../models/Booking.js';

// Generate time slots between start and end times with given interval (minutes)
export function generateTimeSlots(startTime, endTime, intervalMinutes) {
  const slots = [];
  let current = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);

  while (current < end) {
    const slotStart = formatMinutesToTime(current);
    const slotEnd = formatMinutesToTime(current + intervalMinutes);
    slots.push({
      startTime: slotStart,
      endTime: slotEnd,
    });
    current += intervalMinutes;
  }

  return slots;
}

// Parse time string (HH:mm) to minutes since midnight
function parseTimeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

// Format minutes since midnight to time string (HH:mm)
function formatMinutesToTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

// Check if time ranges overlap
export function doTimesOverlap(start1, end1, start2, end2, bufferMinutes = 0) {
  const start1Min = parseTimeToMinutes(start1);
  const end1Min = parseTimeToMinutes(end1);
  const start2Min = parseTimeToMinutes(start2);
  const end2Min = parseTimeToMinutes(end2);

  // Add buffer to end2 (room cleanup time)
  const end1WithBuffer = end1Min + bufferMinutes;

  return !(end1WithBuffer <= start2Min || start1Min >= end2Min);

}

// Validate if a slot is available considering buffer times
export function checkSlotAvailability(slotStart, slotEnd, existingBookings, bufferMinutes = 0) {
  for (const booking of existingBookings) {
    if (doTimesOverlap(slotStart, slotEnd, booking.startTime, booking.endTime, bufferMinutes)) {
      return false;
    }
  }
  return true;
}

// Validate overlapping logic for booking
export function validateOverlap(startTime, endTime) {
  const start = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);
  return end - start;
}

// Validate that slots are consecutive
export function validateSlotsConsecutive(slots) {
  if (slots.length <= 1) return true;

  for (let i = 1; i < slots.length; i++) {
    const prevEnd = addMinutesToTime(slots[i - 1], 30);
    if (prevEnd !== slots[i]) {
      return false;
    }
  }
  return true;
}

// Add minutes to time string
function addMinutesToTime(timeStr, minutes) {
  const totalMinutes = parseTimeToMinutes(timeStr) + minutes;
  return formatMinutesToTime(totalMinutes);
}

// Check for overlapping bookings using database query
export async function validateNoOverlapWithExisting(roomId, date, startTime, endTime, bufferMinutes, session, excludeBookingId = null) {
  // Get all confirmed bookings for this room on this date
  const query = {
    room: roomId,
    date: date,
    status: 'confirmed',
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const existingBookings = await Booking.find(query).session(session);

  // Check each existing booking for overlap
  for (const booking of existingBookings) {
    if (doTimesOverlap(startTime, endTime, booking.startTime, booking.endTime, bufferMinutes)) {
      return true;
    }
  }

  return false;
}

// Calculate refund status based on server time (Section 3.2)
export function calculateRefundStatus(bookingDate, startTime) {
  const now = new Date();
  const bookingStartDateTime = new Date(`${bookingDate}T${startTime}:00`);
  const hoursDiff = (bookingStartDateTime - now) / (1000 * 60 * 60);

  // ≥2 hours before start → refundable
  return hoursDiff >= 2 ? 'cancelled-refundable' : 'cancelled-non-refundable';
}

// Get total booking minutes for a user on a specific day
export async function getUserDailyBookingMinutes(email, date, session = null) {
  const bookings = await Booking.find({
    'bookedBy.email': email,
    date: date,
    status: 'confirmed',
  }).session(session);

  let totalMinutes = 0;
  for (const booking of bookings) {
    totalMinutes += validateOverlap(booking.startTime, booking.endTime);
  }

  return totalMinutes;
}

// Validate daily quota (max 4 hours = 240 minutes) - Section 4.5
export function validateDailyQuota(currentMinutes, requestedMinutes) {
  const MAX_DAILY_MINUTES = 240; // 4 hours
  return (currentMinutes + requestedMinutes) <= MAX_DAILY_MINUTES;
}