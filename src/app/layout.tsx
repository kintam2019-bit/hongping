import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Navbar from '@/components/Navbar';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: '評．香港 — 全港最真實嘅消費者評價平台',
  description: '搵食、預約、消費前，睇咗先決定。香港首個綜合性真實消費者評價平台。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-HK" data-theme="light" className={inter.variable}>
      <body style={{ fontFamily: "var(--font-inter), 'Inter', -apple-system, sans-serif" }}>
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
