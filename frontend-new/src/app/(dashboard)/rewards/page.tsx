"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { motion, AnimatePresence } from "framer-motion";
import {
    Award,
    Trophy,
    Star,
    Zap,
    Flame,
    Target,
    ChevronRight,
    Medal,
    Users,
    Gift
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import axios from "axios";
import { cn } from "@/lib/utils";

import { API_URL } from "@/lib/api";

interface Challenge {
    id?: string;
    icon?: string;
    title: string;
    desc?: string;
    description?: string;
    points?: number;
    xp_reward?: number;
    progress?: number;
    target?: number;
    completed?: boolean;
    category?: string;
    [key: string]: unknown;
}

interface LeaderboardEntry {
    full_name: string;
    total_xp: number;
    current_streak?: number;
    streak?: number;
    level?: number;
    [key: string]: unknown;
}

export default function RewardsPage() {
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [userStats, setUserStats] = useState({ xp: 1250, level: 6, rank: 4, streak: 7 });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem("token");
                const [challengesRes, leaderboardRes] = await Promise.all([
                    axios.get(`${API_URL}/challenges`, { headers: { Authorization: `Bearer ${token}` } }),
                    axios.get(`${API_URL}/leaderboard`, { headers: { Authorization: `Bearer ${token}` } })
                ]);
                setChallenges(challengesRes.data.challenges);
                setLeaderboard(leaderboardRes.data.leaderboard);
            } catch (error) {
                console.error("Error fetching rewards data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    return (
        <div className="min-h-screen pb-20 mt-12">
            <div className="max-w-7xl mx-auto px-4">
                {/* Header Section */}
                <header className="mb-12">
                    <motion.h1
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-5xl font-bold font-poppins tracking-tight"
                    >
                        NutriFit <span className="text-accent-teal">Rewards</span> 🏆
                    </motion.h1>
                    <p className="text-text-secondary mt-3 text-lg">Level up your health, earn XP, and dominate the leaderboard.</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* User Progress Sidebar */}
                    <div className="space-y-6">
                        <Card className="bg-gradient-to-br from-accent-teal/20 to-accent-cyan/10 border-accent-teal/30 p-1 backdrop-blur-3xl overflow-hidden relative">
                            <div className="absolute -right-10 -top-10 w-32 h-32 bg-accent-teal/20 rounded-full blur-3xl" />
                            <CardContent className="pt-8 text-center relative z-10">
                                <div className="w-24 h-24 bg-accent-teal/20 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-accent-teal/50 shadow-[0_0_20px_rgba(45,212,191,0.3)]">
                                    <Award size={48} className="text-accent-teal" />
                                </div>
                                <h3 className="text-2xl font-bold">Level {userStats.level}</h3>
                                <p className="text-text-secondary text-sm mb-6">Master Bio-Hacker</p>

                                <div className="space-y-4 text-left">
                                    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                                        <div className="flex justify-between items-end mb-2">
                                            <span className="text-xs font-bold uppercase text-text-muted">Experience Points</span>
                                            <span className="text-accent-cyan font-bold">{userStats.xp} / 2000 XP</span>
                                        </div>
                                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                            <motion.div
                                                className="h-full bg-accent-cyan"
                                                initial={{ width: 0 }}
                                                animate={{ width: `${(userStats.xp / 2000) * 100}%` }}
                                                transition={{ duration: 1.5, ease: "easeOut" }}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-white/5 rounded-xl p-4 border border-white/10 text-center">
                                            <div className="text-orange-400 mb-1"><Flame size={20} className="mx-auto" /></div>
                                            <p className="text-lg font-bold">{userStats.streak}</p>
                                            <p className="text-[10px] uppercase text-text-muted font-bold">Streak</p>
                                        </div>
                                        <div className="bg-white/5 rounded-xl p-4 border border-white/10 text-center">
                                            <div className="text-accent-teal mb-1"><Trophy size={20} className="mx-auto" /></div>
                                            <p className="text-lg font-bold">#{userStats.rank}</p>
                                            <p className="text-[10px] uppercase text-text-muted font-bold">Rank</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-white/[0.02] border-white/10 backdrop-blur-xl">
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Gift size={18} className="text-purple-400" /> Milestone Rewards
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {[
                                        { label: "Premium Dashboard", xp: "5,000 XP", status: "locked" },
                                        { label: "Elite Badge", xp: "10,000 XP", status: "locked" },
                                        { label: "AI Personal Coach", xp: "25,000 XP", status: "locked" },
                                    ].map((m) => (
                                        <div key={m.label} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 opacity-60">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                                                    <Star size={14} className="text-text-muted" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold">{m.label}</p>
                                                    <p className="text-[10px] text-text-muted">{m.xp}</p>
                                                </div>
                                            </div>
                                            <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Locked</div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Main Content Areas */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Weekly Challenges */}
                        <section>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    <Zap className="text-accent-cyan" /> Weekly Challenges
                                </h2>
                                <span className="text-xs font-bold text-accent-cyan px-2 py-1 rounded-md bg-accent-cyan/10">3 ACTIVE</span>
                            </div>
                            <div className="grid md:grid-cols-2 gap-6">
                                {challenges.map((c, i) => (
                                    <motion.div
                                        key={c.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: i * 0.1 }}
                                    >
                                        <Card className="h-full bg-white/[0.03] border-white/10 hover:border-accent-cyan/30 transition-all group p-1 overflow-hidden relative">
                                            <div className="absolute top-0 right-0 p-2 text-4xl opacity-10 group-hover:scale-125 transition-transform duration-500">{c.icon}</div>
                                            <CardContent className="pt-6 relative z-10">
                                                <div className="text-2xl mb-4">{c.icon}</div>
                                                <h3 className="text-xl font-bold mb-2">{c.title}</h3>
                                                <p className="text-text-secondary text-sm mb-6 leading-relaxed">{c.desc}</p>
                                                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                                    <div className="flex items-center gap-2 text-accent-teal">
                                                        <Zap size={14} />
                                                        <span className="text-sm font-bold">+{c.points} XP</span>
                                                    </div>
                                                    <Button variant="ghost" size="sm" className="hover:bg-accent-cyan/10 hover:text-accent-cyan">
                                                        Activate <ChevronRight size={14} className="ml-1" />
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                ))}
                            </div>
                        </section>

                        {/* Leaderboard Section */}
                        <section>
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                <Users className="text-purple-400" /> Community Leaderboard
                            </h2>
                            <Card className="bg-white/[0.02] border-white/10 backdrop-blur-xl overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-white/5">
                                                <th className="p-4 text-xs font-bold uppercase text-text-muted tracking-wider">Rank</th>
                                                <th className="p-4 text-xs font-bold uppercase text-text-muted tracking-wider">NutriFit Member</th>
                                                <th className="p-4 text-xs font-bold uppercase text-text-muted tracking-wider">Total XP</th>
                                                <th className="p-4 text-xs font-bold uppercase text-text-muted tracking-wider text-right">Streak</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {leaderboard.map((user, i) => (
                                                <tr
                                                    key={user.full_name}
                                                    className={cn(
                                                        "hover:bg-white/[0.03] transition-colors",
                                                        i === 3 ? "bg-accent-teal/10" : "" // Highlighting the current user (Mocked at #4)
                                                    )}
                                                >
                                                    <td className="p-4">
                                                        <div className="flex items-center gap-3">
                                                            {i === 0 ? <Medal className="text-yellow-400" size={20} /> :
                                                                i === 1 ? <Medal className="text-gray-400" size={20} /> :
                                                                    i === 2 ? <Medal className="text-orange-400" size={20} /> :
                                                                        <span className="text-sm font-bold text-text-muted w-5 text-center">{i + 1}</span>}
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-cyan to-accent-teal flex items-center justify-center text-[10px] font-bold">
                                                                {user.full_name.split(' ').map((n: string) => n[0]).join('')}
                                                            </div>
                                                            <span className="text-sm font-medium">{user.full_name} {i === 3 && "(You)"}</span>
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <span className="text-sm font-bold text-accent-cyan">{user.total_xp.toLocaleString()}</span>
                                                    </td>
                                                    <td className="p-4 text-right">
                                                        <div className="flex items-center justify-end gap-1 text-orange-400">
                                                            <Flame size={14} />
                                                            <span className="text-sm font-bold">{user.current_streak}</span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <div className="p-4 bg-white/5 text-center">
                                    <Button variant="ghost" size="sm" className="text-text-muted hover:text-white">
                                        Load More Champions
                                    </Button>
                                </div>
                            </Card>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
}
