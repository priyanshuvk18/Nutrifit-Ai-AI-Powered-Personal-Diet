"use client";

import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Services from "@/components/landing/Services";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <div className="bg-bg-primary min-h-screen text-foreground font-sans selection:bg-accent-cyan/30">
      <Navbar />
      <main>
        <Hero />
        <Services />
      </main>
      <Footer />
    </div>
  );
}
