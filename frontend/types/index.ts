// frontend/types/index.ts
export interface Room {
  _id: string;
  name: string;
  location: {
    floor: number;
    wing: string;
  };
  capacity: number;
  bufferMinutes: number;
  createdAt: Date;
}

export interface Booking {
  _id: string;
  room: Room | string;
  date: string;
  startTime: string;
  endTime: string;
  bookedBy: {
    name: string;
    email: string;
  };
  title: string;
  status: 'confirmed' | 'cancelled-refundable' | 'cancelled-non-refundable';
  createdAt: Date;
  version: number;
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface RoomAvailability {
  room: Room;
  date: string;
  slots: TimeSlot[];
}

export interface CreateBookingRequest {
  roomId: string;
  date: string;
  slots: string[];
  bookedBy: {
    name: string;
    email: string;
  };
  title: string;
}

export interface RescheduleRequest {
  newDate: string;
  newStartTime: string;
  newEndTime: string;
  version: number;
}