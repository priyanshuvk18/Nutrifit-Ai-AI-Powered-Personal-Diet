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
  themeColor: "#060d1b",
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

        {/* Subtle grid & ambient lighting */}
        <div className="fixed inset-0 bg-grid-pattern pointer-events-none -z-10" />
        <div className="gradient-orb gradient-orb-1" />
        <div className="gradient-orb gradient-orb-2" />

        <main className="flex-1 relative z-10 min-h-screen overflow-x-hidden">
          {children}
        </main>

        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "rgba(15, 30, 54, 0.95)",
              color: "#f1f5f9",
              border: "1px solid rgba(34, 211, 238, 0.2)",
              backdropFilter: "blur(12px)",
            },
          }}
        />
      </body>
    </html>
  );
}
