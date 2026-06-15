// frontend/app/rooms/[id]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import axios, { AxiosError } from "axios";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  ArrowLeftIcon,
  CalendarIcon,
  ClockIcon,
  UserIcon,
  EnvelopeIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { Room, RoomAvailability, TimeSlot } from "@/types";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

interface BookingFormData {
  title: string;
  name: string;
  email: string;
}

export default function RoomDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [room, setRoom] = useState<Room | null>(null);
  const [selectedDate, setSelectedDate] = useState(
    format(new Date(), "yyyy-MM-dd"),
  );
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingForm, setBookingForm] = useState<BookingFormData>({
    title: "",
    name: "",
    email: "",
  });

  useEffect(() => {
    if (id) {
      fetchAvailability();
    }
  }, [id, selectedDate]);

  const fetchAvailability = async () => {
    setLoading(true);
    try {
      const response = await axios.get<RoomAvailability>(
        `${API_URL}/rooms/${id}/availability`,
        {
          params: { date: selectedDate },
        },
      );
      setRoom(response.data.room);
      setSlots(response.data.slots);
    } catch (error) {
      console.error("Error fetching availability:", error);
      toast.error("Error fetching room availability");
    } finally {
      setLoading(false);
    }
  };

  const toggleSlot = (slotStart: string) => {
    setSelectedSlots((prev) => {
      if (prev.includes(slotStart)) {
        // Schedule toast after state update
        setTimeout(() => toast("Slot removed", { icon: "🗑️" }), 0);
        return prev.slice(0, prev.indexOf(slotStart));
      } else {
        const slot = slots.find((s) => s.startTime === slotStart);
        if (!slot?.available) {
          setTimeout(
            () => toast.error("This slot is already booked!", { icon: "❌" }),
            0,
          );
          return prev;
        }

        if (prev.length === 0) {
          setTimeout(() => toast.success("Slot selected", { icon: "✅" }), 0);
          return [slotStart];
        }

        const allSlots = [...prev, slotStart].sort();
        let isConsecutive = true;
        for (let i = 0; i < allSlots.length - 1; i++) {
          const currentIndex = slots.findIndex(
            (s) => s.startTime === allSlots[i],
          );
          const nextIndex = slots.findIndex(
            (s) => s.startTime === allSlots[i + 1],
          );
          if (nextIndex !== currentIndex + 1) {
            isConsecutive = false;
            break;
          }
        }

        if (!isConsecutive) {
          setTimeout(
            () =>
              toast.error("Please select consecutive time slots only!", {
                icon: "⚠️",
              }),
            0,
          );
          return prev;
        }

        setTimeout(
          () =>
            toast.success(`${allSlots.length} slots selected`, { icon: "✅" }),
          0,
        );
        return allSlots;
      }
    });
  };

  const handleBooking = async () => {
    if (!bookingForm.title || !bookingForm.name || !bookingForm.email) {
      toast.error("Please fill all booking details");
      return;
    }

    if (selectedSlots.length === 0) {
      toast.error("Please select at least one time slot");
      return;
    }

    if (!id) {
      toast.error("Invalid room");
      return;
    }

    const loadingToast = toast.loading("Creating your booking...");

    try {
      await axios.post(`${API_URL}/bookings`, {
        roomId: id,
        date: selectedDate,
        slots: selectedSlots,
        bookedBy: {
          name: bookingForm.name,
          email: bookingForm.email,
        },
        title: bookingForm.title,
      });

      toast.dismiss(loadingToast);
      toast.success("✅ Booking confirmed successfully!", {
        duration: 4000,
        icon: "🎉",
      });

      setSelectedSlots([]);
      setBookingForm({ title: "", name: "", email: "" });
      fetchAvailability();
    } catch (error) {
      toast.dismiss(loadingToast);
      const axiosError = error as AxiosError<{ error: string }>;

      if (axiosError.response?.status === 409) {
        toast.error(
          "⚠️ These time slots are no longer available! Someone else booked them just now.",
          {
            duration: 5000,
            icon: "🔴",
          },
        );
        fetchAvailability();
      } else {
        toast.error(
          axiosError.response?.data?.error || "Error creating booking",
        );
      }
    }
  };

  const getSlotStatus = (
    slot: TimeSlot,
  ): "booked" | "selected" | "available" => {
    if (!slot.available) return "booked";
    if (selectedSlots.includes(slot.startTime)) return "selected";
    return "available";
  };

  const getEndTime = () => {
    if (selectedSlots.length === 0) return "";
    const lastSlot = slots.find(
      (s) => s.startTime === selectedSlots[selectedSlots.length - 1],
    );
    return lastSlot?.endTime || "";
  };

  const totalHours = (selectedSlots.length * 30) / 60;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => router.back()}
          className="mb-6 inline-flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors group"
        >
          <ArrowLeftIcon className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          Back to Rooms
        </motion.button>

        {room && (
          <>
            {/* Room Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-xl p-6 mb-8"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                    {room.name}
                  </h1>
                  <div className="flex flex-wrap gap-4 text-gray-600">
                    <span className="flex items-center gap-2">
                      <span className="text-xl">👥</span>
                      Capacity: {room.capacity} people
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="text-xl">📍</span>
                      Floor {room.location?.floor}, {room.location?.wing} Wing
                    </span>
                  </div>
                </div>
                <div className="bg-primary-50 text-primary-700 px-4 py-2 rounded-full text-sm font-medium">
                  {room.bufferMinutes > 0
                    ? `${room.bufferMinutes}min cleanup time`
                    : "No buffer time"}
                </div>
              </div>
            </motion.div>

            {/* Date Selector */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="bg-white rounded-2xl shadow-xl p-6 mb-8"
            >
              <label className="flex items-center gap-2 text-gray-700 font-semibold mb-3">
                <CalendarIcon className="w-5 h-5 text-primary-600" />
                Select Date:
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={format(new Date(), "yyyy-MM-dd")}
                className="w-full md:w-auto px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
              />
            </motion.div>

            {/* Time Slots Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl shadow-xl p-6 mb-8"
            >
              <h2 className="text-2xl font-bold mb-4 text-gray-800">
                Available Time Slots
              </h2>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mb-6 pb-4 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-100 border-2 border-green-400 rounded"></div>
                  <span className="text-sm text-gray-600">Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-primary-600 rounded"></div>
                  <span className="text-sm text-gray-600">Selected</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-100 border-2 border-red-400 rounded"></div>
                  <span className="text-sm text-gray-600">Booked</span>
                </div>
              </div>

              {loading ? (
                <LoadingSpinner />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {slots.map((slot, idx) => {
                    const status = getSlotStatus(slot);
                    return (
                      <motion.button
                        key={slot.startTime}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.01 }}
                        onClick={() => toggleSlot(slot.startTime)}
                        disabled={status === "booked"}
                        className={`
                          p-3 rounded-xl border-2 transition-all duration-200 text-sm font-medium
                          ${status === "available" && "bg-green-50 border-green-200 hover:bg-green-100 hover:scale-105"}
                          ${status === "selected" && "bg-primary-600 text-white border-primary-700 shadow-lg scale-105"}
                          ${status === "booked" && "bg-gray-100 border-gray-200 cursor-not-allowed opacity-50"}
                        `}
                      >
                        <div className="font-semibold">{slot.startTime}</div>
                        <div className="text-xs opacity-75">
                          - {slot.endTime}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </motion.div>

            {/* Booking Form */}
            <AnimatePresence>
              {selectedSlots.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 50 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-2xl shadow-xl p-6"
                >
                  <h3 className="text-2xl font-bold mb-4 text-gray-800">
                    Complete Your Booking
                  </h3>

                  <div className="bg-gradient-to-r from-primary-50 to-blue-50 p-4 rounded-xl mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Selected Slots</p>
                        <p className="font-semibold text-gray-800">
                          {selectedSlots.length} slots
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Duration</p>
                        <p className="font-semibold text-gray-800">
                          {totalHours} hour{totalHours !== 1 ? "s" : ""}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Time Range</p>
                        <p className="font-semibold text-gray-800">
                          {selectedSlots[0]} - {getEndTime()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2">
                        <DocumentTextIcon className="w-4 h-4 text-primary-600" />
                        Meeting Title
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Team Standup, Client Meeting"
                        value={bookingForm.title}
                        onChange={(e) =>
                          setBookingForm({
                            ...bookingForm,
                            title: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2">
                        <UserIcon className="w-4 h-4 text-primary-600" />
                        Your Name
                      </label>
                      <input
                        type="text"
                        placeholder="Full name"
                        value={bookingForm.name}
                        onChange={(e) =>
                          setBookingForm({
                            ...bookingForm,
                            name: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2">
                        <EnvelopeIcon className="w-4 h-4 text-primary-600" />
                        Your Email
                      </label>
                      <input
                        type="email"
                        placeholder="email@example.com"
                        value={bookingForm.email}
                        onChange={(e) =>
                          setBookingForm({
                            ...bookingForm,
                            email: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>

                    <button
                      onClick={handleBooking}
                      className="w-full bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white font-bold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-lg"
                    >
                      Confirm Booking
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
}
