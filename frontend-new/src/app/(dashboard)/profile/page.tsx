"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { motion } from "framer-motion";
import { User, Shield, Bell, Target, Settings, LogOut, Award } from "lucide-react";
import toast from "react-hot-toast";
import AchievementTrophy from "@/components/three/AchievementTrophy";

export default function ProfilePage() {
    const [isEditing, setIsEditing] = useState(false);

    return (
        <div className="min-h-screen pb-12 bg-bg-primary">
            <div className="max-w-4xl mx-auto px-4 mt-12">
                <header className="mb-10 flex items-center justify-between">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="text-4xl font-bold font-poppins">Account <span className="text-accent-teal">Settings</span></h1>
                        <p className="text-text-secondary mt-2">Manage your physiological profile and preferences.</p>
                    </motion.div>
                    <Button variant="outline" className="text-red-400 border-red-400/20 hover:bg-red-400/10">
                        <LogOut size={18} className="mr-2" /> Logout
                    </Button>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Sidebar Nav */}
                    <div className="space-y-2">
                        {[
                            { name: "Personal Info", icon: User, active: true },
                            { name: "Security", icon: Shield },
                            { name: "Notifications", icon: Bell },
                            { name: "My Goals", icon: Target },
                            { name: "Preferences", icon: Settings },
                        ].map((item) => (
                            <button
                                key={item.name}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${item.active
                                    ? "bg-accent-teal/10 text-accent-teal border border-accent-teal/20"
                                    : "hover:bg-white/5 text-text-secondary"
                                    }`}
                            >
                                <item.icon size={18} />
                                {item.name}
                            </button>
                        ))}
                    </div>

                    {/* Main Content */}
                    <div className="md:col-span-3 space-y-6">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-6">
                                <CardTitle className="text-xl">Personal Information</CardTitle>
                                <Button size="sm" onClick={() => setIsEditing(!isEditing)}>
                                    {isEditing ? "Save Changes" : "Edit Profile"}
                                </Button>
                            </CardHeader>
                            <CardContent className="pt-8 space-y-8">
                                <div className="flex items-center gap-6">
                                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-accent-teal to-accent-cyan flex items-center justify-center text-white text-3xl font-bold border-4 border-bg-card shadow-glow">
                                        JD
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold">John Doe</h3>
                                        <p className="text-text-muted text-sm italic">User ID: #8829-AFX</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm text-text-secondary">Full Name</label>
                                        <Input disabled={!isEditing} defaultValue="John Doe" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-text-secondary">Email Address</label>
                                        <Input disabled defaultValue="john.doe@example.com" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-text-secondary">Age</label>
                                        <Input disabled={!isEditing} type="number" defaultValue="28" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-text-secondary">Gender</label>
                                        <Input disabled={!isEditing} defaultValue="Male" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-r from-bg-card to-accent-teal/5 border-accent-teal/20 backdrop-blur-md">
                            <CardContent className="p-8">
                                <div className="flex flex-col md:flex-row items-center gap-8">
                                    <div className="flex-1 text-center md:text-left">
                                        <div className="flex items-center gap-4 text-accent-teal mb-4 justify-center md:justify-start">
                                            <Target size={24} />
                                            <h3 className="text-lg font-bold uppercase tracking-widest">Active Goal</h3>
                                        </div>
                                        <p className="text-2xl font-bold mb-2">Weight Loss & Cardiac Resilience</p>
                                        <p className="text-sm text-text-secondary max-w-md">Your current plan is optimized to reduce LDL cholesterol and maintain a 500kcal deficit daily.</p>
                                        <Button variant="secondary" className="mt-6 shadow-glow-teal">Change Goal</Button>
                                    </div>
                                    <div className="w-full max-w-[200px]">
                                        <AchievementTrophy color="#2dd4bf" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card className="backdrop-blur-md">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm flex items-center gap-2">
                                        <Award size={16} className="text-accent-cyan" /> Persistence Award
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <AchievementTrophy color="#0ea5e9" />
                                    <p className="text-center text-xs text-text-muted mt-2">15 Day Steak</p>
                                </CardContent>
                            </Card>
                            <Card className="backdrop-blur-md">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm flex items-center gap-2">
                                        <Award size={16} className="text-orange-400" /> Nutrient Master
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <AchievementTrophy color="#fbbf24" />
                                    <p className="text-center text-xs text-text-muted mt-2">Perfect Macro Match</p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
