// frontend/app/layout.tsx
import type { Metadata, Viewport } from 'next';
import ToastProvider from '@/components/ui/ToastProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'RoomIt - Smart Meeting Room Booking System',
  description: 'Enterprise-grade meeting room booking with concurrency control',
  keywords: 'meeting room booking, conference room, scheduling, concurrency safe',
  authors: [{ name: 'RoomIt Team' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <ToastProvider />
      </body>
    </html>
  );
}