"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { motion } from "framer-motion";
import { Calculator, Zap, Thermometer, Ruler } from "lucide-react";
import toast from "react-hot-toast";
import PhysioModel from "@/components/three/PhysioModel";

export default function CalculatorsPage() {
    const [height, setHeight] = useState("");
    const [weight, setWeight] = useState("");
    const [bmi, setBmi] = useState<number | null>(null);

    // BMR & TDEE State
    const [age, setAge] = useState("");
    const [gender, setGender] = useState("male");
    const [activityLevel, setActivityLevel] = useState("1.2");
    const [bmr, setBmr] = useState<number | null>(null);
    const [tdee, setTdee] = useState<number | null>(null);

    const calculateBMI = () => {
        if (!height || !weight) {
            toast.error("Please enter height and weight in the BMI section");
            return;
        }
        const h = parseFloat(height) / 100;
        const w = parseFloat(weight);
        const result = w / (h * h);
        setBmi(result);
        toast.success("BMI Calculated!");
    };

    const calculateResults = () => {
        if (!height || !weight || !age) {
            toast.error("Please fill in high, weight, and age");
            return;
        }

        const h = parseFloat(height);
        const w = parseFloat(weight);
        const a = parseFloat(age);
        const activity = parseFloat(activityLevel);

        // Mifflin-St Jeor Equation
        let bmrResult = 0;
        if (gender === "male") {
            bmrResult = (10 * w) + (6.25 * h) - (5 * a) + 5;
        } else {
            bmrResult = (10 * w) + (6.25 * h) - (5 * a) - 161;
        }

        const tdeeResult = bmrResult * activity;

        setBmr(bmrResult);
        setTdee(tdeeResult);
        toast.success("Calculations complete!");
    };

    return (
        <div className="min-h-screen pb-12 bg-bg-primary">
            <div className="max-w-5xl mx-auto px-4 mt-12">
                <header className="mb-10 text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl font-bold font-poppins"
                    >
                        Health <span className="text-accent-cyan">Calculators</span> 🧮
                    </motion.h1>
                    <p className="text-text-secondary mt-2">Precision tools to track your physiological metrics.</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* 3D Body Sidebar */}
                    <div className="lg:col-span-4 sticky top-24 hidden lg:block">
                        <Card className="border-accent-teal/20 h-[600px] flex flex-col items-center justify-center p-6 bg-white/5 backdrop-blur-xl">
                            <h3 className="text-xl font-bold text-accent-teal mb-4">Physiological Engine</h3>
                            <div className="flex-1 w-full">
                                <PhysioModel bmi={bmi || 22} />
                            </div>
                        </Card>
                    </div>

                    <div className="lg:col-span-8 grid grid-cols-1 gap-8">
                        {/* BMI Section */}
                        <Card className="border-accent-cyan/20 backdrop-blur-md">
                            <CardHeader className="flex flex-row items-center gap-3">
                                <div className="p-2 bg-accent-cyan/10 text-accent-cyan rounded-lg">
                                    <Ruler size={24} />
                                </div>
                                <CardTitle>BMI Calculator</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm text-text-secondary">Height (cm)</label>
                                    <Input type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="175" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-text-secondary">Weight (kg)</label>
                                    <Input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="70" />
                                </div>
                                <Button className="w-full h-11 shadow-glow-cyan" variant="primary" onClick={calculateBMI}>
                                    Calculate BMI
                                </Button>

                                {bmi !== null && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="p-6 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20 text-center"
                                    >
                                        <p className="text-sm text-text-secondary mb-1">Your BMI</p>
                                        <p className="text-4xl font-bold text-accent-cyan">{bmi.toFixed(1)}</p>
                                        <p className="text-xs text-text-muted mt-2">
                                            Status: {bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy" : bmi < 30 ? "Overweight" : "Obese"}
                                        </p>
                                    </motion.div>
                                )}
                            </CardContent>
                        </Card>

                        {/* BMR & TDEE Section */}
                        <Card className="border-accent-teal/20">
                            <CardHeader className="flex flex-row items-center gap-3">
                                <div className="p-2 bg-accent-teal/10 text-accent-teal rounded-lg">
                                    <Zap size={24} />
                                </div>
                                <CardTitle>BMR & TDEE</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-text-secondary">Age</label>
                                        <Input type="number" value={age} onChange={(e) => setAge(e.target.value)} placeholder="25" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-text-secondary">Gender</label>
                                        <select
                                            value={gender}
                                            onChange={(e) => setGender(e.target.value)}
                                            className="w-full h-10 px-3 rounded-md bg-white/5 border border-white/10 text-sm outline-none focus:border-accent-teal transition-all"
                                        >
                                            <option value="male" className="bg-bg-primary">Male</option>
                                            <option value="female" className="bg-bg-primary">Female</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm text-text-secondary">Activity Level</label>
                                    <select
                                        value={activityLevel}
                                        onChange={(e) => setActivityLevel(e.target.value)}
                                        className="w-full h-10 px-3 rounded-md bg-white/5 border border-white/10 text-sm outline-none focus:border-accent-teal transition-all"
                                    >
                                        <option value="1.2" className="bg-bg-primary">Sedentary (Office job)</option>
                                        <option value="1.375" className="bg-bg-primary">Lightly Active (1-2 days/wk)</option>
                                        <option value="1.55" className="bg-bg-primary">Moderately Active (3-5 days/wk)</option>
                                        <option value="1.725" className="bg-bg-primary">Very Active (6-7 days/wk)</option>
                                        <option value="1.9" className="bg-bg-primary">Extra Active (Athlete)</option>
                                    </select>
                                </div>

                                <Button className="w-full h-11" onClick={calculateResults}>
                                    Calculate Daily Needs
                                </Button>

                                {bmr !== null && tdee !== null && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="space-y-4 mt-6 pt-6 border-t border-white/10"
                                    >
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-4 rounded-xl bg-white/5 text-center">
                                                <p className="text-xs text-text-muted uppercase mb-1">BMR</p>
                                                <p className="text-xl font-bold text-accent-teal">{bmr.toFixed(0)}</p>
                                                <p className="text-[10px] text-text-muted">kcal/day</p>
                                            </div>
                                            <div className="p-4 rounded-xl bg-accent-teal/10 border border-accent-teal/20 text-center">
                                                <p className="text-xs text-text-muted uppercase mb-1">TDEE</p>
                                                <p className="text-2xl font-bold text-accent-teal">{tdee.toFixed(0)}</p>
                                                <p className="text-[10px] text-text-muted">kcal/day</p>
                                            </div>
                                        </div>
                                        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                                            <p className="text-xs text-center text-text-secondary leading-relaxed">
                                                To maintain your weight, you should consume ~<span className="text-accent-teal font-bold">{tdee.toFixed(0)} calories</span> per day.
                                            </p>
                                        </div>
                                    </motion.div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
