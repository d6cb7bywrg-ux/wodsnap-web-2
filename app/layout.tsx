import type { Metadata, Viewport } from 'next';
import './globals.css';
import BottomNav from '@/components/BottomNav';

export const metadata: Metadata = {
  title: 'WODSnap - מעקב אימוני קרוספיט',
  description: 'סריקת לוחות אימון ומעקב התקדמות ושיאים אישיים',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'WODSnap',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#020617',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="he" dir="rtl" className="dark">
      <body className="bg-slate-950 text-slate-50 min-h-screen antialiased pb-24">
        <main className="max-w-md mx-auto px-4 pt-6">{children}</main>
        <BottomNav />
      </body>
    </html>
  );
}