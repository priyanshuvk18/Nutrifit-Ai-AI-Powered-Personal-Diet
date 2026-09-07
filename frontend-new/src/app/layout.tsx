import React from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-poppins"
});

export const viewport: Viewport = {
  themeColor: "#0a1628",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: "NutriFit AI - Personal Diet & Fitness",
  description: "AI-powered personal diet and fitness planner using medical reports",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NutriFit AI",
  },
  formatDetection: {
    telephone: false,
  },
};

import SWRegistration from "@/components/SWRegistration";
import Background3D from "@/components/three/Background3D";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${poppins.variable} font-sans antialiased text-foreground flex min-h-screen`} suppressHydrationWarning>
        <SWRegistration />
        <Background3D />

        {/* Background Effects */}
        <div className="gradient-orb gradient-orb-1" />
        <div className="gradient-orb gradient-orb-2" />

        {/* Flash of Light Effect */}
        <div className="fixed top-0 left-0 w-[1px] h-full bg-gradient-to-b from-accent-cyan via-accent-teal to-transparent shadow-[0_0_80px_25px_rgba(0,212,255,0.4)] z-[1000]" />

        <main className="flex-1 relative z-10 min-h-screen overflow-x-hidden">
          {children}
        </main>

        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#111f35',
              color: '#fff',
              border: '1px solid rgba(0, 212, 255, 0.1)',
            },
          }}
        />
      </body>
    </html>
  );
}
