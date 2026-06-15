# 🏢 RoomIt - Enterprise Meeting Room Booking System

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js)](https://nextjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green?logo=node.js)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?logo=mongodb)](https://mongodb.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.0-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)

A production-grade meeting room booking system with **database-level concurrency control** that prevents double-booking even under simultaneous requests.

## 🚀 Live Demo

- **Frontend:** [https://roomit.vercel.app](https://roomit.vercel.app) *(Add your deployed URL)*
- **Backend API:** [https://roomit-api.onrender.com](https://roomit-api.onrender.com) *(Add your deployed URL)*

## 📋 Features

### Core Features (Section 3)
- ✅ **Database-level double-booking prevention** - MongoDB unique compound index ensures no overlapping bookings
- ✅ **Server-side refund calculation** - Automatic refund eligibility based on 2-hour cancellation window
- ✅ **Real-time availability grid** - 30-minute time slots with instant updates
- ✅ **Atomic transactions** - Multi-slot bookings with rollback on conflict

### Extended Features (Section 4) - 3 Items Implemented
1. **🔄 Reschedule with Optimistic Locking (4.4)**
   - Version-based conflict detection
   - Atomic slot swap (free old, reserve new)
   - User-friendly conflict messages

2. **⏰ Per-User Daily Booking Quota (4.5)**
   - Max 4 hours per user per day
   - Server-side enforcement with concurrency handling
   - Automatic quota calculation on cancellation

3. **🧹 Buffer Time Between Bookings (4.3)**
   - Configurable cleanup time per room (5-30 minutes)
   - Buffer slots shown as unavailable
   - Database-level buffer enforcement

### Additional Features
- 🎨 **Modern UI** - Tailwind CSS with smooth animations (Framer Motion)
- 📱 **Fully Responsive** - Works on desktop, tablet, and mobile
- 🔔 **Toast Notifications** - Real-time feedback for all actions
- 🧪 **Concurrency Test Script** - Automated double-booking prevention testing
- 📅 **30-Minute Slots** - Flexible booking intervals
- ✅ **Consecutive Slot Validation** - Prevents non-contiguous bookings

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 14.2 | React framework with App Router |
| TypeScript | 5.0 | Type safety |
| Tailwind CSS | 3.0 | Styling |
| Framer Motion | 10.0 | Animations |
| React Hot Toast | 4.0 | Notifications |
| Axios | 1.6 | API calls |
| date-fns | 3.0 | Date manipulation |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 18+ | Runtime |
| Express | 4.18 | Web framework |
| MongoDB | 7.5 | Database |
| Mongoose | 7.5 | ODM |
| MongoDB Atlas | - | Cloud database (replica set) |

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB Atlas account (free tier) or local MongoDB with replica set

### Backend Setup

```bash
# Clone repository
git clone https://github.com/yourusername/roomit.git
cd roomit/backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Update .env with your MongoDB URI
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/roomit?retryWrites=true&w=majority
# PORT=5000

# Seed database with sample data
npm run seed

# Start development server
npm run dev
Frontend Setup
bash
# Open new terminal
cd ../frontend

# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local

# Update .env.local with backend URL
# NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Start development server
npm run dev
🧪 Testing Concurrency
Run the automated concurrency test to verify double-booking prevention:

bash
cd backend
npm run test:concurrency
Expected Output:

text
============================================================
🧪 CONCURRENCY TEST - Double Booking Prevention
============================================================

📊 RESULTS:
   ✅ Successful: 1
   ⚠️  Conflicts (409): 9
   ❌ Other errors: 0

🎉 TEST PASSED! Only one booking succeeded.
   Database-level unique index prevented double-booking!
📡 API Endpoints
Method	Endpoint	Description
GET	/api/rooms	List all rooms
GET	/api/rooms/:id/availability?date=YYYY-MM-DD	Get availability grid
POST	/api/bookings	Create booking (with concurrency checks)
GET	/api/bookings?email=user@example.com	Get user's bookings
PATCH	/api/bookings/:id/cancel	Cancel booking (calculates refund)
PATCH	/api/bookings/:id/reschedule	Reschedule with optimistic locking
DELETE	/api/bookings/:id	Permanent delete
🏗️ Architecture
Double-Booking Prevention Strategy
The system uses a MongoDB compound unique index to prevent double-bookings at the database level:

javascript
bookingSchema.index(
  { room: 1, date: 1, startTime: 1 },
  { 
    unique: true,
    partialFilterExpression: { status: 'confirmed' }
  }
);
This ensures that even under 10 concurrent requests, only one booking succeeds.

Transaction Flow for Multi-Slot Bookings
















🎯 Project Structure
text
roomit/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   ├── Booking.js
│   │   │   └── Room.js
│   │   ├── routes/
│   │   │   ├── bookings.js
│   │   │   └── rooms.js
│   │   ├── scripts/
│   │   │   ├── seed.js
│   │   │   └── concurrency-test.js
│   │   ├── utils/
│   │   │   └── bookingUtils.js
│   │   └── index.js
│   ├── .env
│   └── package.json
├── frontend/
│   ├── app/
│   │   ├── rooms/
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   └── ui/
│   ├── lib/
│   │   └── api.ts
│   ├── types/
│   │   └── index.ts
│   ├── .env.local
│   └── package.json
└── README.md
🚦 Deployment
Backend (Render/Railway)
Push code to GitHub

Connect repository to Render/Railway

Add environment variables:

MONGODB_URI: Your MongoDB Atlas connection string

PORT: 5000

Deploy

Frontend (Vercel)
Connect repository to Vercel

Add environment variable:

NEXT_PUBLIC_API_URL: Your deployed backend URL

Deploy

🎥 Walkthrough Video
[Link to 8-12 minute walkthrough video]

The video covers:

Normal booking flow (2 min)

Double-booking conflict demo (2 min)

Refund window demonstration (1 min)

Extended features demos (3 min)

Concurrency prevention explanation (1 min)

One thing I'd improve (1 min)

📊 Implementation Status
Requirement	Status	Notes
Section 3.1 - Double-booking prevention	✅	MongoDB unique index
Section 3.2 - Refund window logic	✅	Server-side calculation
Section 3.3 - Consistent availability	✅	Same source of truth
Section 4.3 - Buffer time	✅	Configurable per room
Section 4.4 - Reschedule (optimistic locking)	✅	Version-based
Section 4.5 - Daily booking quota	✅	4-hour limit
Concurrency test	✅	Automated script
Responsive UI	✅	Mobile-first design
🤔 One Thing I'd Improve
Implement WebSocket real-time updates so when a booking is made, all connected clients see the availability update instantly without refreshing. This would enhance user experience during high-traffic periods.

📝 Environment Variables
Backend (.env)
bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/roomit?retryWrites=true&w=majority
PORT=5000
Frontend (.env.local)
bash
NEXT_PUBLIC_API_URL=http://localhost:5000/api
👨‍💻 Author
Rinku Kumar

GitHub: https://github.com/Mr-Rinku-Kumar

Email: 730551rinku@gmail.com

📄 License
MIT © 2024 RoomIt

🙏 Acknowledgments
MongoDB for their unique index feature

Next.js team for the amazing framework

Tailwind CSS for the utility-first CSS

Built with ❤️ for Rahane AiTech Ltd.