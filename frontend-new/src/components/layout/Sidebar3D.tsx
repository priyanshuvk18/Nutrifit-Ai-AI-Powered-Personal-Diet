"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Utensils,
    Calculator,
    MessageSquare,
    User,
    LogOut,
    FileText,
    Settings,
    Activity,
    Heart,
    ChevronRight,
} from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Diet Plans", href: "/plans", icon: FileText },
    { name: "Food Tracker", href: "/food-tracker", icon: Utensils },
    { name: "Outbreak Map", href: "/outbreak", icon: Activity },
    { name: "Health Card", href: "/health-card", icon: Heart },
    { name: "Calculators", href: "/calculators", icon: Calculator },
    { name: "AI Assistant", href: "/chatbot", icon: MessageSquare },
    { name: "Doctor View", href: "/doctor", icon: User },
    { name: "Admin Panel", href: "/admin", icon: Settings },
];

const sidebarVariants = {
    hidden: { opacity: 0, x: -20 },
    show: {
        opacity: 1,
        x: 0,
        transition: { staggerChildren: 0.07, delayChildren: 0.1, type: "spring" as const, stiffness: 200, damping: 22 }
    }
};

const itemVariants = {
    hidden: { opacity: 0, x: -18 },
    show: { opacity: 1, x: 0, transition: { type: "spring" as const, stiffness: 260, damping: 22 } }
};

export default function Sidebar3D() {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = () => {
        localStorage.removeItem("token");
        router.push("/login");
    };

    return (
        <aside className="fixed left-0 top-0 h-screen w-20 lg:w-64 z-50 bg-bg-primary/40 backdrop-blur-2xl border-r border-white/10 flex flex-col transition-all duration-500 overflow-hidden">
            {/* Logo Section */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 22, delay: 0.05 }}
                className="p-6 flex items-center gap-3"
            >
                <motion.div
                    whileHover={{ scale: 1.1, rotate: -5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 12 }}
                    className="w-10 h-10 bg-gradient-to-br from-accent-teal to-accent-cyan rounded-xl flex items-center justify-center shadow-glow-teal shrink-0"
                >
                    <span className="text-xl">🥗</span>
                </motion.div>
                <span className="font-poppins font-bold text-xl tracking-tight hidden lg:block bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                    NutriFit <span className="text-accent-cyan">AI</span>
                </span>
            </motion.div>

            {/* Navigation Section */}
            <motion.nav
                variants={sidebarVariants}
                initial="hidden"
                animate="show"
                className="flex-1 px-3 mt-8 space-y-1"
            >
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <motion.div key={item.href} variants={itemVariants}>
                            <Link
                                href={item.href}
                                className={cn(
                                    "group relative flex items-center h-12 rounded-xl transition-all duration-300",
                                    isActive
                                        ? "bg-accent-teal/10 text-accent-teal shadow-[inset_0_0_20px_rgba(20,184,166,0.1)] border border-accent-teal/20"
                                        : "text-text-secondary hover:bg-white/5 hover:text-white"
                                )}
                            >
                                <motion.div
                                    className="w-14 lg:w-16 flex items-center justify-center shrink-0"
                                    whileHover={{ scale: 1.15 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 14 }}
                                >
                                    <item.icon
                                        size={22}
                                        className={cn(
                                            "transition-transform duration-300",
                                            isActive ? "drop-shadow-[0_0_6px_rgba(20,184,166,0.8)]" : ""
                                        )}
                                    />
                                </motion.div>
                                <span className="font-medium text-sm hidden lg:block">
                                    {item.name}
                                </span>

                                {/* Mobile: active indicator */}
                                {isActive && (
                                    <motion.div
                                        layoutId="active-nav"
                                        className="absolute left-0 w-1 h-6 bg-accent-teal rounded-r-full shadow-glow-teal lg:hidden"
                                    />
                                )}

                                {/* Desktop: active arrow */}
                                {isActive && (
                                    <motion.div
                                        initial={{ opacity: 0, x: -4 }}
                                        animate={{ opacity: 0.5, x: 0 }}
                                        className="absolute right-4 hidden lg:block"
                                    >
                                        <ChevronRight size={14} />
                                    </motion.div>
                                )}

                                {/* Hover glow effect */}
                                <div className="absolute inset-0 rounded-xl bg-white/0 group-hover:bg-white/[0.03] transition-colors duration-200 pointer-events-none" />

                                {/* Mobile tooltip */}
                                <div className="absolute left-full ml-4 px-3 py-2 bg-accent-teal text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none lg:hidden whitespace-nowrap shadow-glow-teal z-[60]">
                                    {item.name}
                                </div>
                            </Link>
                        </motion.div>
                    );
                })}
            </motion.nav>

            {/* Footer Section */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="p-3 mt-auto space-y-2 pb-8"
            >
                <motion.button
                    onClick={handleLogout}
                    whileHover={{ x: 3, color: "#f87171" }}
                    transition={{ type: "spring", stiffness: 400, damping: 15 }}
                    className="w-full h-12 flex items-center rounded-xl text-text-muted hover:bg-red-500/10 hover:text-red-400 transition-colors group"
                >
                    <div className="w-14 lg:w-16 flex items-center justify-center shrink-0">
                        <LogOut size={22} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                    <span className="font-medium text-sm hidden lg:block">Sign Out</span>
                </motion.button>
            </motion.div>
        </aside>
    );
}
