"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

const navLinks = ["Home", "Services"];

export default function Navbar() {
    const [hoveredLink, setHoveredLink] = useState<string | null>(null);

    return (
        <motion.nav
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 22, delay: 0.1 }}
            className="fixed top-0 left-0 right-0 z-50 bg-bg-primary/80 backdrop-blur-md border-b border-white/10"
        >
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-3 group">
                    <motion.div
                        whileHover={{ scale: 1.1, rotate: -5 }}
                        transition={{ type: "spring", stiffness: 400, damping: 15 }}
                        className="w-10 h-10 bg-gradient-to-br from-accent-teal to-accent-cyan rounded-xl flex items-center justify-center shadow-glow-teal"
                    >
                        <span className="text-xl">🥗</span>
                    </motion.div>
                    <span className="font-poppins font-bold text-2xl tracking-tight bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                        NutriFit <span className="text-accent-cyan">AI</span>
                    </span>
                </Link>

                {/* Desktop Links */}
                <div className="hidden md:flex items-center gap-8">
                    {navLinks.map((item) => (
                        <Link
                            key={item}
                            href={`#${item.toLowerCase()}`}
                            className="relative text-text-secondary hover:text-white transition-colors font-medium py-1"
                            onMouseEnter={() => setHoveredLink(item)}
                            onMouseLeave={() => setHoveredLink(null)}
                        >
                            {item}
                            {hoveredLink === item && (
                                <motion.span
                                    layoutId="nav-hover-line"
                                    className="absolute -bottom-0.5 left-0 right-0 h-[2px] bg-gradient-to-r from-accent-cyan to-accent-teal rounded-full"
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: 1 }}
                                    exit={{ scaleX: 0 }}
                                    transition={{ duration: 0.2 }}
                                />
                            )}
                        </Link>
                    ))}
                </div>

                {/* CTA Button */}
                <Link href="/login">
                    <motion.button
                        whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(0,212,255,0.45)" }}
                        whileTap={{ scale: 0.95 }}
                        className="px-6 py-2.5 bg-gradient-to-r from-accent-cyan to-accent-teal rounded-full font-semibold text-white shadow-glow-teal hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition-all relative overflow-hidden group"
                    >
                        <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[150%] skew-x-[-20deg] group-hover:animate-shine" />
                        <span className="relative z-10">Get Started</span>
                    </motion.button>
                </Link>
            </div>
        </motion.nav>
    );
}
