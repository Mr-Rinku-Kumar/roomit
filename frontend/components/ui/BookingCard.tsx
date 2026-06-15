// frontend/components/ui/BookingCard.tsx
'use client';

import { Booking, Room } from '@/types';
import { CalendarIcon, ClockIcon, UserIcon, XCircleIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

interface BookingCardProps {
  booking: Booking;
  onCancel: (id: string) => void;
}

export default function BookingCard({ booking, onCancel }: BookingCardProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'confirmed':
        return { color: 'green', icon: CheckCircleIcon, text: 'Confirmed' };
      case 'cancelled-refundable':
        return { color: 'yellow', icon: CheckCircleIcon, text: 'Refundable' };
      case 'cancelled-non-refundable':
        return { color: 'red', icon: XCircleIcon, text: 'Non-refundable' };
      default:
        return { color: 'gray', icon: XCircleIcon, text: status };
    }
  };

  const statusConfig = getStatusConfig(booking.status);
  const StatusIcon = statusConfig.icon;

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 p-5 border border-gray-100">
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-gray-800 text-lg">{booking.title}</h3>
        <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${statusConfig.color}-100 text-${statusConfig.color}-800`}>
          <StatusIcon className={`w-3 h-3 inline mr-1 text-${statusConfig.color}-600`} />
          {statusConfig.text}
        </span>
      </div>
      
      <div className="space-y-2 text-sm text-gray-600">
        <p className="flex items-center gap-2">
          <span className="font-medium">Room:</span> {(booking.room as Room)?.name}
        </p>
        <p className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4" />
          {booking.date}
        </p>
        <p className="flex items-center gap-2">
          <ClockIcon className="w-4 h-4" />
          {booking.startTime} - {booking.endTime}
        </p>
        <p className="flex items-center gap-2">
          <UserIcon className="w-4 h-4" />
          {booking.bookedBy.name}
        </p>
      </div>
      
      {booking.status === 'confirmed' && (
        <button
          onClick={() => onCancel(booking._id)}
          className="mt-4 w-full bg-red-50 hover:bg-red-100 text-red-700 font-medium py-2 px-4 rounded-lg transition-all duration-200 text-sm"
        >
          Cancel Booking
        </button>
      )}
    </div>
  );
}