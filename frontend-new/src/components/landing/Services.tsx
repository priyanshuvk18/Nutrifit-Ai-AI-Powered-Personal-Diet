"use client";

import React, { useRef } from "react";
import { motion, useInView, Variants } from "framer-motion";
import { FileText, Activity, Utensils, Zap } from "lucide-react";

const services = [
    {
        icon: Activity,
        title: "Primary Care",
        desc: "Comprehensive health checkups and AI-driven analysis of your medical reports.",
        color: "from-blue-400 to-blue-600",
        shadow: "shadow-blue-500/20"
    },
    {
        icon: Utensils,
        title: "Diet Planning",
        desc: "Personalized meal plans tailored to your specific health needs and goals.",
        color: "from-amber-400 to-amber-600",
        shadow: "shadow-amber-500/20"
    },
    {
        icon: Zap,
        title: "AI Analysis",
        desc: "Instant insights from your health data using advanced machine learning.",
        color: "from-purple-400 to-purple-600",
        shadow: "shadow-purple-500/20"
    },
    {
        icon: FileText,
        title: "Emergency Support",
        desc: "24/7 access to critical health information and quick consultation.",
        color: "from-red-400 to-red-600",
        shadow: "shadow-red-500/20"
    }
];

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.15,
            delayChildren: 0.1,
        }
    }
};

const cardVariants: Variants = {
    hidden: { opacity: 0, y: 40, scale: 0.9 },
    show: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            type: "spring" as const,
            stiffness: 300,
            damping: 24
        }
    }
};

export default function Services() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px 0px" });

    return (
        <section id="services" className="py-24 relative z-10 overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-1/3 h-1/2 bg-gradient-to-b from-accent-cyan/5 to-transparent blur-3xl -z-10" />
            <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-gradient-to-t from-accent-teal/5 to-transparent blur-3xl -z-10" />

            <div className="max-w-7xl mx-auto px-6" ref={ref}>
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-3xl md:text-5xl font-bold font-poppins mb-4 tracking-tight">
                        Our Services
                    </h2>
                    <motion.div
                        initial={{ width: 0 }}
                        animate={isInView ? { width: 80 } : { width: 0 }}
                        transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                        className="h-1.5 bg-gradient-to-r from-accent-cyan to-accent-teal mx-auto rounded-full"
                    />
                </motion.div>

                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate={isInView ? "show" : "hidden"}
                    className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
                >
                    {services.map((service, index) => (
                        <motion.div
                            key={index}
                            variants={cardVariants}
                            whileHover={{
                                y: -10,
                                scale: 1.02,
                                transition: { type: "spring", stiffness: 400, damping: 10 }
                            }}
                            className="bg-bg-elevated/80 backdrop-blur-sm p-8 rounded-[2rem] border border-white/5 hover:border-white/20 transition-colors group relative overflow-hidden"
                        >
                            {/* Hover Gradient Overlay */}
                            <div className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />

                            <motion.div
                                whileHover={{ rotate: [0, -10, 10, 0], transition: { duration: 0.5 } }}
                                className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${service.color} flex items-center justify-center mb-6 shadow-lg ${service.shadow}`}
                            >
                                <service.icon size={30} className="text-white drop-shadow-md" />
                            </motion.div>

                            <h3 className="text-xl font-bold mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/80 transition-all">
                                {service.title}
                            </h3>
                            <p className="text-text-secondary text-sm leading-relaxed group-hover:text-text-primary/90 transition-colors duration-300">
                                {service.desc}
                            </p>

                            {/* Ornamental corner */}
                            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-gradient-to-tl border border-white/10 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-xl" style={{ backgroundImage: `var(--tw-gradient-stops)` }} />
                        </motion.div>
                    ))}
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                    transition={{ delay: 0.8, duration: 0.5 }}
                    className="mt-16 text-center"
                >
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-8 py-4 bg-transparent border border-accent-cyan text-accent-cyan font-bold rounded-xl hover:bg-accent-cyan hover:text-bg-primary hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition-all duration-300 relative overflow-hidden group"
                    >
                        <span className="relative z-10">View All Services</span>
                        <div className="absolute inset-0 bg-accent-cyan scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 ease-out -z-0" />
                    </motion.button>
                </motion.div>
            </div>
        </section>
    );
}
