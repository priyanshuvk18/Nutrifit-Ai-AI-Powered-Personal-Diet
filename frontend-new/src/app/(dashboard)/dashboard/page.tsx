"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { motion, AnimatePresence, useInView } from "framer-motion";
import {
    TrendingUp,
    TrendingDown,
    Target,
    Flame,
    GlassWater,
    ChevronRight,
    Plus,
    Utensils,
    Calculator,
    MessageSquare,
    Calendar,
    Activity,
    ShieldAlert,
    Award
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { cn } from "@/lib/utils";
import MedicalReportUploader from "@/components/dashboard/MedicalReportUploader";
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar
} from "recharts";

// Mock Data
const calorieData = [
    { day: "Mon", kcal: 1850 },
    { day: "Tue", kcal: 2100 },
    { day: "Wed", kcal: 1750 },
    { day: "Thu", kcal: 1950 },
    { day: "Fri", kcal: 1450 },
    { day: "Sat", kcal: 2200 },
    { day: "Sun", kcal: 1900 },
];

const weightData = [
    { week: "W1", kg: 74.2 },
    { week: "W2", kg: 73.8 },
    { week: "W3", kg: 73.5 },
    { week: "W4", kg: 72.8 },
    { week: "W5", kg: 72.5 },
];

const nutrientData = [
    { name: "Protein", value: 30, color: "#2DD4BF" },
    { name: "Carbs", value: 50, color: "#38BDF8" },
    { name: "Fats", value: 20, color: "#F87171" },
];

const riskTimeline = [
    { date: "Feb 10", risk: 2 },
    { date: "Feb 12", risk: 4 },
    { date: "Feb 14", risk: 8 },
    { date: "Feb 16", risk: 5 },
    { date: "Feb 18", risk: 3 },
    { date: "Feb 20", risk: 7 },
    { date: "Feb 22", risk: 9 },
];

const streakDays = [
    { day: 15, status: "complete" },
    { day: 16, status: "complete" },
    { day: 17, status: "complete" },
    { day: 18, status: "missed" },
    { day: 19, status: "complete" },
    { day: 20, status: "complete" },
    { day: 21, status: "current" },
    { day: 22, status: "upcoming" },
    { day: 23, status: "upcoming" },
];

const cardContainerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1, delayChildren: 0.05 }
    }
};

const cardItemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring" as const, stiffness: 280, damping: 22 } }
};

export default function DashboardPage() {
    const [stats, setStats] = useState({
        calories: 1450,
        water: 1.5,
        protein: 85,
        weight: 72.5,
        streak: 7,
        xp: 1250,
        level: 6
    });
    const analyticsRef = React.useRef(null);
    const analyticsInView = useInView(analyticsRef, { once: true, margin: "-80px 0px" });

    const dashboardCards = [
        { title: "Daily Calories", value: `${stats.calories}`, unit: "kcal", icon: Flame, color: "text-orange-400", bg: "bg-orange-400/10" },
        { title: "Water Intake", value: `${stats.water}`, unit: "Liters", icon: GlassWater, color: "text-blue-400", bg: "bg-blue-400/10" },
        { title: "Health Streak", value: `${stats.streak}`, unit: "Days", icon: Activity, color: "text-accent-teal", bg: "bg-accent-teal/10" },
        { title: "NutriXP", value: `${stats.xp}`, unit: "pts", icon: Award, color: "text-purple-400", bg: "bg-purple-400/10" },
    ];

    return (
        <div className="min-h-screen pb-20 overflow-x-hidden">
            <div className="max-w-7xl mx-auto px-4 mt-12">
                {/* Header */}
                <header className="mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
                    <div>
                        <motion.h1
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-5xl font-bold font-poppins tracking-tight"
                        >
                            Hello, <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan to-accent-teal">Champion!</span> 🚀
                        </motion.h1>
                        <p className="text-text-secondary mt-3 text-lg">You&apos;re at Level {stats.level}. Keep up the momentum!</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-accent-teal animate-pulse" />
                            <span className="text-sm font-medium">System Optimal</span>
                        </div>
                    </div>
                </header>

                {/* Highlight Stats */}
                <motion.div
                    variants={cardContainerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
                >
                    {dashboardCards.map((card) => (
                        <motion.div
                            key={card.title}
                            variants={cardItemVariants}
                            whileHover={{ y: -4, scale: 1.02, transition: { type: "spring", stiffness: 400, damping: 18 } }}
                        >
                            <Card className="group relative overflow-hidden bg-white/70 backdrop-blur-md shadow-sm border-white/50 hover:border-accent-cyan/40 hover:shadow-lg transition-all duration-500 cursor-default p-1 h-full">
                                <div className={cn("absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500", card.bg)} />
                                <CardContent className="pt-6 relative z-10">
                                    <div className="flex justify-between items-start mb-4">
                                        <motion.div
                                            whileHover={{ rotate: [0, -8, 8, 0], transition: { duration: 0.4 } }}
                                            className={cn("p-2.5 rounded-xl", card.bg)}
                                        >
                                            <card.icon className={card.color} size={24} />
                                        </motion.div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-text-muted text-[10px] uppercase tracking-wider font-bold">Today</span>
                                            <div className="flex items-center gap-1 text-accent-teal text-xs font-medium">
                                                <TrendingUp size={12} /> +12%
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-text-secondary text-sm font-semibold tracking-wide uppercase">{card.title}</h3>
                                        <div className="flex items-baseline gap-1 mt-2">
                                            <span className="text-4xl font-bold font-poppins">{card.value}</span>
                                            <span className="text-text-tertiary text-sm font-medium">{card.unit}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </motion.div>

                <motion.div
                    ref={analyticsRef}
                    initial={{ opacity: 0, y: 30 }}
                    animate={analyticsInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                    transition={{ duration: 0.6, type: "spring", stiffness: 200, damping: 24 }}
                    className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12"
                >
                    {/* Analytics Section */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Calorie trend */}
                        <Card className="bg-white/70 backdrop-blur-md border-white/50 shadow-sm">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <div>
                                    <CardTitle className="text-xl">Weekly Calorie Consumption</CardTitle>
                                    <p className="text-sm text-text-muted">Tracking your energy intake vs goal</p>
                                </div>
                                <div className="flex gap-2">
                                    <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                                        <div className="w-2 h-2 rounded-full bg-accent-cyan" /> Intake
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                                        <div className="w-2 h-2 rounded-full bg-white/20" /> Goal
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="h-[300px] w-full mt-4">
                                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                        <AreaChart data={calorieData}>
                                            <defs>
                                                <linearGradient id="colorKcal" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                                            <XAxis
                                                dataKey="day"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#94A3B8', fontSize: 12 }}
                                                dy={10}
                                            />
                                            <YAxis
                                                hide
                                                domain={[0, 'dataMax + 500']}
                                            />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#0f172a' }}
                                                itemStyle={{ color: '#22D3EE' }}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="kcal"
                                                stroke="#22D3EE"
                                                strokeWidth={3}
                                                fillOpacity={1}
                                                fill="url(#colorKcal)"
                                                animationDuration={2000}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Weight Chart */}
                            <Card className="bg-white/70 backdrop-blur-md border-white/50 shadow-sm">
                                <CardHeader>
                                    <CardTitle className="text-lg">Weight Transformation</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="h-[200px] w-full">
                                        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                            <LineChart data={weightData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                                                <XAxis dataKey="week" hide />
                                                <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
                                                <Tooltip
                                                    contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#0f172a' }}
                                                />
                                                <Line
                                                    type="stepAfter"
                                                    dataKey="kg"
                                                    stroke="#F472B6"
                                                    strokeWidth={3}
                                                    dot={{ fill: '#F472B6', strokeWidth: 2, r: 4 }}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="flex items-center justify-between mt-4">
                                        <div className="text-center">
                                            <p className="text-xs text-text-muted uppercase">Start</p>
                                            <p className="font-bold">75.0 kg</p>
                                        </div>
                                        <div className="w-12 h-[2px] bg-white/10" />
                                        <div className="text-center">
                                            <p className="text-xs text-text-muted uppercase">Goal</p>
                                            <p className="font-bold text-accent-cyan">70.0 kg</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Nutrients Pie */}
                            <Card className="bg-white/70 backdrop-blur-md border-white/50 shadow-sm">
                                <CardHeader>
                                    <CardTitle className="text-lg">Nutrient Split</CardTitle>
                                </CardHeader>
                                <CardContent className="flex flex-col items-center">
                                    <div className="h-[160px] w-full">
                                        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                            <PieChart>
                                                <Pie
                                                    data={nutrientData}
                                                    innerRadius={50}
                                                    outerRadius={70}
                                                    paddingAngle={8}
                                                    dataKey="value"
                                                >
                                                    {nutrientData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="grid grid-cols-3 gap-4 w-full mt-4">
                                        {nutrientData.map((n) => (
                                            <div key={n.name} className="text-center">
                                                <div className="flex items-center justify-center gap-1 mb-1">
                                                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: n.color }} />
                                                    <span className="text-[10px] text-text-muted uppercase font-bold">{n.name}</span>
                                                </div>
                                                <p className="text-sm font-bold">{n.value}%</p>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Sidebar Area */}
                    <div className="space-y-8">
                        {/* Streak Calendar */}
                        <Card className="bg-white/70 backdrop-blur-md border-white/50 shadow-sm overflow-hidden relative group">
                            <div className="absolute top-0 right-0 p-4 transform transition-transform group-hover:scale-125 duration-500 opacity-50">
                                <Calendar size={48} className="text-accent-teal/10" />
                            </div>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Flame size={18} className="text-orange-400" /> Activity Streak
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-7 gap-2">
                                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                                        <div key={`${d}-${i}`} className="text-[10px] text-center text-text-muted font-bold mb-1">{d}</div>
                                    ))}
                                    {streakDays.map((s, i) => (
                                        <div
                                            key={i}
                                            className={cn(
                                                "aspect-square rounded-md flex items-center justify-center text-[10px] font-bold transition-all",
                                                s.status === "complete" ? "bg-accent-teal/40 text-white border border-accent-teal/50 shadow-[0_0_10px_rgba(45,212,191,0.2)]" :
                                                    s.status === "current" ? "bg-accent-cyan animate-pulse text-bg-main" :
                                                        s.status === "missed" ? "border border-white/5 bg-white/5 text-text-tertiary" :
                                                            "border border-white/10 bg-transparent text-text-muted opacity-40"
                                            )}
                                        >
                                            {s.day}
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-6 p-3 rounded-xl bg-accent-teal/10 border border-accent-teal/20">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-accent-teal/20 rounded-lg">
                                            <ShieldAlert size={16} className="text-accent-teal" />
                                        </div>
                                        <p className="text-xs leading-tight">
                                            <span className="font-bold text-accent-teal">Power Up!</span> Log water for today to keep the 🔥 alive.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Outbreak Risk Timeline */}
                        <Card className="bg-white/70 backdrop-blur-md border-white/50 shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-lg">Risk Intelligence</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-5">
                                    <div className="h-[120px] w-full">
                                        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                            <BarChart data={riskTimeline}>
                                                <Bar
                                                    dataKey="risk"
                                                    radius={[4, 4, 0, 0]}
                                                    fill="#F87171"
                                                >
                                                    {riskTimeline.map((entry, index) => (
                                                        <Cell
                                                            key={`cell-${index}`}
                                                            fill={entry.risk > 7 ? '#EF4444' : entry.risk > 4 ? '#FBBF24' : '#10B981'}
                                                            fillOpacity={0.8}
                                                        />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-red-400/5 border border-red-400/10">
                                        <div className="flex items-start gap-4">
                                            <div className="p-2 bg-red-400/20 rounded-xl text-red-400">
                                                <TrendingUp size={18} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-red-400">Predictive Alert</p>
                                                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                                                    Based on last 7 days, Dengue spread likely to increase <span className="text-red-400 font-bold">12%</span> in your area.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-white/70 backdrop-blur-md border-white/50 shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-lg">Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-4">
                                {[
                                    { href: "/food-tracker", icon: Plus, label: "Log Food", color: "text-accent-teal", bg: "bg-accent-teal/20" },
                                    { href: "/calculators", icon: Calculator, label: "Health Calc", color: "text-accent-cyan", bg: "bg-accent-cyan/20" },
                                    { href: "/chatbot", icon: MessageSquare, label: "Ask AI", color: "text-purple-400", bg: "bg-purple-400/20" },
                                    { href: "/rewards", icon: Target, label: "Challenges", color: "text-orange-400", bg: "bg-orange-400/20" },
                                ].map((action) => (
                                    <Link
                                        key={action.label}
                                        href={action.href}
                                        className="flex flex-col items-center gap-3 p-5 rounded-2xl hover:bg-white/5 border border-white/5 hover:border-white/20 transition-all group"
                                    >
                                        <div className={cn("p-2.5 rounded-xl group-hover:scale-110 transition-transform", action.bg, action.color)}>
                                            <action.icon size={22} />
                                        </div>
                                        <span className="text-xs font-bold uppercase tracking-widest text-text-muted">{action.label}</span>
                                    </Link>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                </motion.div>

                {/* Upload Section Full Width */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                >
                    <Card className="bg-gradient-to-br from-bg-card to-accent-teal/10 border-accent-teal/20 overflow-hidden group">
                        <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-accent-teal/5 rounded-full blur-3xl group-hover:bg-accent-teal/10 transition-all duration-1000" />
                        <div className="p-10 relative z-10 flex flex-col md:flex-row items-center gap-10">
                            <div className="flex-1 text-center md:text-left">
                                <h2 className="text-3xl font-bold mb-3 tracking-tight">AI Diagnostic Center</h2>
                                <p className="text-lg text-text-secondary leading-relaxed max-w-xl">
                                    Upload your latest medical report for deep molecular analysis.
                                    Our Gemini AI will scan for early risks and optimize your bio-metrics.
                                </p>
                            </div>
                            <div className="w-full md:w-[450px]">
                                <MedicalReportUploader />
                            </div>
                        </div>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}

