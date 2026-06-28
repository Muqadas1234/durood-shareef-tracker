import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";
import { GoogleAnalytics } from "@next/third-parties/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Global Durood Sharif Tracker — Real-Time Devotional Dashboard",
  description: "Log, track, and visualize Durood Sharif recitations worldwide in real-time. Join a global community of spiritual devotion with country-wise charts, city leaderboards, and interactive analytics. Presented by Anjuman Ghulaman-e-Qalandar.",
  keywords: ["Durood Sharif", "Durood Tracker", "Salawat Tracker", "Islamic Tracker", "Islamic Analytics", "Realtime Durood", "Spiritual Dashboard", "Anjuman Ghulaman-e-Qalandar"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#fdfaf4]">
        <LanguageProvider>
          <AuthProvider>
            <Navbar />
            <div className="flex-grow">{children}</div>
            <Footer />
          </AuthProvider>
        </LanguageProvider>
        <GoogleAnalytics gaId="G-N953HKBJ72" />
      </body>
    </html>
  );
}
