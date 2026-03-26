"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.15, delayChildren: 0.1 }
    }
};

const colVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 260, damping: 22 } }
};

export default function Footer() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-80px 0px" });

    return (
        <footer className="border-t border-white/10 bg-bg-dark relative z-10 py-12 overflow-hidden">
            {/* Ambient glow */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-gradient-to-t from-accent-teal/5 to-transparent blur-3xl pointer-events-none" />

            <motion.div
                ref={ref}
                variants={containerVariants}
                initial="hidden"
                animate={isInView ? "show" : "hidden"}
                className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-8"
            >
                {/* Brand */}
                <motion.div variants={colVariants} className="col-span-1 md:col-span-2">
                    <Link href="/" className="flex items-center gap-3 mb-6 group w-fit">
                        <motion.span
                            whileHover={{ rotate: [0, -10, 10, 0] }}
                            transition={{ duration: 0.5 }}
                            className="text-2xl inline-block"
                        >
                            🥗
                        </motion.span>
                        <span className="font-poppins font-bold text-2xl tracking-tight text-white">
                            NutriFit <span className="text-accent-cyan">AI</span>
                        </span>
                    </Link>
                    <p className="text-text-secondary max-w-sm leading-relaxed">
                        Empowering your health journey with advanced AI diagnostics and personalized care plans.
                    </p>
                    {/* Social dots */}
                    <div className="flex gap-3 mt-6">
                        {["#", "#", "#"].map((href, i) => (
                            <motion.a
                                key={i}
                                href={href}
                                whileHover={{ scale: 1.2, backgroundColor: "rgba(0,212,255,0.2)" }}
                                className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-text-muted hover:text-accent-cyan transition-colors"
                            >
                                <span className="text-xs">{["𝕏", "in", "gh"][i]}</span>
                            </motion.a>
                        ))}
                    </div>
                </motion.div>

                {/* Quick Links */}
                <motion.div variants={colVariants}>
                    <h4 className="font-bold mb-4 text-white tracking-wide">Quick Links</h4>
                    <ul className="space-y-2 text-text-secondary">
                        {[
                            { href: "#home", label: "Home" },
                            { href: "#services", label: "Services" },
                        ].map((item) => (
                            <li key={item.label}>
                                <Link
                                    href={item.href}
                                    className="hover:text-accent-cyan transition-colors inline-flex items-center gap-1 group"
                                >
                                    <span className="w-0 group-hover:w-2 overflow-hidden transition-all duration-200 text-accent-cyan text-xs">›</span>
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </motion.div>

                {/* Resources */}
                <motion.div variants={colVariants}>
                    <h4 className="font-bold mb-4 text-white tracking-wide">Resources</h4>
                    <ul className="space-y-2 text-text-secondary">
                        {[
                            { href: "/login", label: "Login" },
                            { href: "/register", label: "Register" },
                            { href: "#", label: "Privacy Policy" },
                            { href: "#", label: "Terms of Service" },
                        ].map((item) => (
                            <li key={item.label}>
                                <Link
                                    href={item.href}
                                    className="hover:text-accent-cyan transition-colors inline-flex items-center gap-1 group"
                                >
                                    <span className="w-0 group-hover:w-2 overflow-hidden transition-all duration-200 text-accent-cyan text-xs">›</span>
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </motion.div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={isInView ? { opacity: 1 } : { opacity: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-white/5 text-center text-text-muted text-sm"
            >
                © {new Date().getFullYear()} NutriFit AI. All rights reserved. Made with ❤️ for your health.
            </motion.div>
        </footer>
    );
}
