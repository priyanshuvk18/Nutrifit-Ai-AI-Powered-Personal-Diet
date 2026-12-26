"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.2,
            delayChildren: 0.1,
        }
    }
};

const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { type: "spring" as const, stiffness: 300, damping: 24 }
    }
};

export default function Hero() {
    const heroRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"]
    });

    // Parallax effects
    const yBg = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
    const opacityBg = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

    return (
        <section ref={heroRef} id="home" className="relative min-h-screen flex items-center pt-20 overflow-hidden">
            {/* Animated Background Blur */}
            <motion.div
                style={{ y: yBg, opacity: opacityBg }}
                className="absolute inset-0 pointer-events-none -z-10"
            >
                <div className="absolute top-20 left-10 w-96 h-96 bg-accent-cyan/10 rounded-full blur-[100px] animate-pulse-slow" />
                <div className="absolute bottom-20 right-10 w-[30rem] h-[30rem] bg-accent-teal/10 rounded-full blur-[120px] mix-blend-screen" />
            </motion.div>

            <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">

                {/* Text Content */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="relative z-10"
                >
                    <motion.div variants={itemVariants} className="inline-block px-4 py-2 mb-6 rounded-full bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan font-semibold text-sm shadow-[0_0_15px_rgba(0,212,255,0.2)]">
                        AI-Powered Healthcare ✨
                    </motion.div>

                    <motion.h1 variants={itemVariants} className="text-5xl lg:text-7xl font-bold font-poppins leading-tight mb-6">
                        Your Health, <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan to-accent-teal relative inline-block">
                            Our Priority
                            <motion.span
                                className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-accent-cyan to-transparent rounded-full"
                                initial={{ scaleX: 0, originX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ delay: 1, duration: 1, ease: "easeOut" }}
                            />
                        </span>
                    </motion.h1>

                    <motion.p variants={itemVariants} className="text-lg text-text-secondary mb-8 max-w-xl leading-relaxed">
                        Experience the future of personal wellness with AI-driven diet plans, real-time tracking, and expert medical analysis tailored just for you.
                    </motion.p>

                    <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
                        <Link href="/register">
                            <motion.button
                                whileHover={{ scale: 1.04, boxShadow: "0 0 32px rgba(34,211,238,0.45)" }}
                                whileTap={{ scale: 0.96 }}
                                className="px-8 py-4 bg-gradient-to-r from-accent-cyan to-accent-teal text-bg-dark font-bold rounded-xl shadow-glow-teal transition-all flex items-center gap-2 group relative overflow-hidden cursor-pointer"
                            >
                                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-[150%] skew-x-[-20deg] group-hover:animate-[shine_1.5s_ease-out_infinite]" />
                                Start Your Journey
                                <motion.span
                                    animate={{ x: [0, 5, 0] }}
                                    transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                                >
                                    <ArrowRight size={20} />
                                </motion.span>
                            </motion.button>
                        </Link>
                        <Link href="#services">
                            <motion.button
                                whileHover={{ scale: 1.04, backgroundColor: "rgba(255,255,255,0.1)" }}
                                whileTap={{ scale: 0.96 }}
                                className="px-8 py-4 bg-white/5 border border-white/15 text-text-primary font-semibold rounded-xl hover:bg-white/10 transition-all backdrop-blur-sm cursor-pointer"
                            >
                                Learn More
                            </motion.button>
                        </Link>
                    </motion.div>
                </motion.div>

                {/* Visual Content (3D Placeholder or Image) */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8, rotateY: 15 }}
                    animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                    transition={{ duration: 1.2, delay: 0.4, type: "spring", bounce: 0.4 }}
                    className="relative h-[600px] hidden lg:block perspective-1000"
                >
                    {/* Main Hero Image/Graphic */}
                    <motion.div
                        animate={{ rotate: [3, 5, 3] }}
                        transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                        className="absolute inset-0 bg-gradient-to-br from-accent-cyan/30 to-accent-teal/30 rounded-[3rem] blur-3xl z-0"
                    />

                    <motion.div
                        whileHover={{ scale: 1.02, rotateY: -5, rotateX: 5 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        className="relative h-full w-full bg-white/5 backdrop-blur-md border border-white/20 rounded-[2rem] overflow-hidden flex items-center justify-center p-8 z-10 shadow-2xl transform-gpu"
                        style={{ transformStyle: 'preserve-3d' }}
                    >
                        <div className="relative w-full h-full rounded-xl overflow-hidden shadow-2xl">
                            <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-transparent to-transparent z-10" />
                            <motion.img
                                initial={{ scale: 1.2 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 10, ease: "linear", repeat: Infinity, repeatType: "reverse" }}
                                src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                                alt="Doctor"
                                className="w-full h-full object-cover"
                            />
                        </div>

                        {/* Floating Cards */}
                        <motion.div
                            animate={{ y: [0, -15, 0], rotateZ: [0, 2, 0] }}
                            transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                            className="absolute top-10 right-10 bg-bg-card-solid/90 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-xl z-20 flex items-center gap-3"
                            style={{ translateZ: 50 }}
                        >
                            <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ repeat: Infinity, duration: 1, ease: "easeInOut" }}
                                className="w-10 h-10 bg-red-500/20 text-red-500 rounded-lg flex items-center justify-center text-xl drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]"
                            >
                                ❤️
                            </motion.div>
                            <div>
                                <div className="text-sm font-bold text-white">Heart Rate</div>
                                <div className="text-xs text-text-secondary font-mono">72 BPM</div>
                            </div>
                        </motion.div>

                        <motion.div
                            animate={{ y: [0, 15, 0], rotateZ: [0, -2, 0] }}
                            transition={{ repeat: Infinity, duration: 6, delay: 1, ease: "easeInOut" }}
                            className="absolute bottom-20 left-10 bg-bg-card-solid/90 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-xl z-20 flex items-center gap-3"
                            style={{ translateZ: 30 }}
                        >
                            <motion.div
                                whileHover={{ rotate: 180 }}
                                transition={{ duration: 0.5 }}
                                className="w-10 h-10 bg-green-500/20 text-green-400 rounded-lg flex items-center justify-center text-xl"
                            >
                                🥗
                            </motion.div>
                            <div>
                                <div className="text-sm font-bold text-white">Calories</div>
                                <div className="text-xs text-accent-teal font-mono font-bold">1,250 kcal</div>
                            </div>
                        </motion.div>
                    </motion.div>
                </motion.div>
            </div>

        </section>
    );
}
