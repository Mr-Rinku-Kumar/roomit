// frontend/app/page.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  BuildingOfficeIcon,
  CalendarIcon,
  MagnifyingGlassIcon,
  ArrowRightIcon,
  CheckBadgeIcon,
  ShieldCheckIcon,
  BoltIcon,
} from "@heroicons/react/24/outline";
import { Room, Booking } from "@/types";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import BookingCard from "@/components/ui/BookingCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function Home() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [showBookings, setShowBookings] = useState(false);
  const [searchEmail, setSearchEmail] = useState("");

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await axios.get<Room[]>(`${API_URL}/rooms`);
      setRooms(response.data);
    } catch (error) {
      console.error("Error fetching rooms:", error);
      toast.error("Failed to fetch rooms");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBookings = async () => {
    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    try {
      const response = await axios.get<Booking[]>(`${API_URL}/bookings`, {
        params: { email },
      });
      setBookings(response.data);
      setShowBookings(true);
      if (response.data.length === 0) {
        toast("No bookings found", { icon: "📅" });
      } else {
        toast.success(`Found ${response.data.length} booking(s)`);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Error fetching bookings");
    }
  };

  const cancelBooking = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;

    try {
      const response = await axios.patch<{ message: string; booking: Booking }>(
        `${API_URL}/bookings/${bookingId}/cancel`,
      );
      toast.success(response.data.message);
      fetchUserBookings();
    } catch (error) {
      toast.error("Error cancelling booking");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Hero Section */}
      <header className="relative bg-gradient-to-r from-primary-600 via-primary-500 to-primary-700 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600/50 to-primary-800/50"></div>
        <div className="relative container mx-auto px-4 py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
              <ShieldCheckIcon className="w-5 h-5" />
              <span className="text-sm font-medium">
                Concurrency-Safe Booking System
              </span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
              RoomIt
            </h1>
            <p className="text-xl md:text-2xl mb-4 opacity-95">
              Smart Meeting Room Booking System
            </p>
            <p className="text-base md:text-lg opacity-90 max-w-2xl mx-auto">
              Book with confidence - No double bookings guaranteed.
              Enterprise-grade concurrency control.
            </p>
            <div className="flex flex-wrap gap-4 justify-center mt-8">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                <BoltIcon className="w-5 h-5 text-yellow-400" />
                <span className="text-sm">Real-time Availability</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                <CheckBadgeIcon className="w-5 h-5 text-green-400" />
                <span className="text-sm">Atomic Transactions</span>
              </div>
            </div>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent"></div>
      </header>

      <div className="container mx-auto px-4 py-12">
        {/* Rooms Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-16"
        >
          <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                Available Meeting Rooms
              </h2>
              <p className="text-gray-600">
                Choose from our premium conference spaces
              </p>
            </div>
            <div className="bg-primary-50 rounded-lg px-4 py-2">
              <span className="text-primary-600 font-semibold">
                {rooms.length} Rooms Available
              </span>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {rooms.map((room, index) => (
                <motion.div
                  key={room._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Link href={`/rooms/${room._id}`}>
                    <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:-translate-y-1">
                      <div className="h-32 bg-gradient-to-r from-primary-400 to-primary-600 relative overflow-hidden">
                        <div className="absolute inset-0 bg-black opacity-10 group-hover:opacity-0 transition-opacity"></div>
                        <BuildingOfficeIcon className="absolute bottom-4 right-4 w-12 h-12 text-white opacity-50" />
                      </div>
                      <div className="p-5">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className="text-xl font-bold text-gray-800 group-hover:text-primary-600 transition-colors">
                            {room.name}
                          </h3>
                          <span className="bg-primary-100 text-primary-700 text-xs px-2 py-1 rounded-full font-medium">
                            {room.capacity} seats
                          </span>
                        </div>
                        <div className="space-y-2 text-sm text-gray-600 mb-4">
                          <p className="flex items-center gap-2">
                            <span className="text-lg">📍</span>
                            Floor {room.location?.floor}, {room.location?.wing}{" "}
                            Wing
                          </p>
                          <p className="flex items-center gap-2">
                            <span className="text-lg">👥</span>
                            Capacity: {room.capacity} people
                          </p>
                          {room.bufferMinutes > 0 && (
                            <p className="flex items-center gap-2 text-orange-600">
                              <span className="text-lg">⏱️</span>
                              {room.bufferMinutes} min cleanup time
                            </p>
                          )}
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                          <span className="text-primary-600 text-sm font-medium">
                            Book Now
                          </span>
                          <ArrowRightIcon className="w-4 h-4 text-primary-600 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Bookings Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white rounded-2xl shadow-xl p-6 md:p-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                Your Bookings
              </h2>
              <p className="text-gray-600 mt-1">
                View and manage your upcoming meetings
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                onKeyPress={(e) => e.key === "Enter" && fetchUserBookings()}
              />
            </div>
            <button
              onClick={fetchUserBookings}
              className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105"
            >
              View Bookings
            </button>
          </div>

          <AnimatePresence>
            {showBookings && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                {bookings.length === 0 ? (
                  <div className="text-center py-12">
                    <CalendarIcon className="w-20 h-20 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500 text-lg">
                      No bookings found for this email
                    </p>
                    <p className="text-gray-400 text-sm mt-2">
                      Try booking a room to get started
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bookings.map((booking) => (
                      <BookingCard
                        key={booking._id}
                        booking={booking}
                        onCancel={cancelBooking}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
