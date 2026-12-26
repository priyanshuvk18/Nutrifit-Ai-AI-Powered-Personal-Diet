"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { api, getApiErrorMessage } from "@/lib/api";

export default function RegisterPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        full_name: "",
        age: "",
        gender: "male",
        height: "",
        weight: "",
        activity_level: "moderate",
        goal: "maintenance",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await api.post("/auth/register", {
                ...formData,
                age: formData.age ? parseInt(formData.age) : null,
                height: formData.height ? parseFloat(formData.height) : null,
                weight: formData.weight ? parseFloat(formData.weight) : null,
            });

            toast.success("Account created! Please log in.");
            router.push("/login");
        } catch (error: unknown) {
            toast.error(getApiErrorMessage(error, "Registration failed."));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-2xl"
            >
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <img src="/logo.png" alt="NutriFit AI Logo" className="h-16 w-auto object-contain" />
                    </div>
                    <h1 className="text-3xl font-bold font-poppins text-text-primary">Join NutriFit AI</h1>
                    <p className="text-text-secondary">Start your personalized health transformation</p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-center">Create Your Account</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleRegister} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-text-secondary">👤 Full Name</label>
                                    <Input name="full_name" placeholder="John Doe" onChange={handleChange} required />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-text-secondary">📧 Email Address</label>
                                    <Input name="email" type="email" placeholder="john@example.com" onChange={handleChange} required />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-text-secondary">🔒 Password</label>
                                    <Input name="password" type="password" placeholder="••••••••" onChange={handleChange} required />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-text-secondary">🎂 Age</label>
                                        <Input name="age" type="number" placeholder="25" onChange={handleChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-text-secondary">⚧ Gender</label>
                                        <select
                                            name="gender"
                                            className="flex h-11 w-full rounded-lg border border-white/10 bg-bg-tertiary/70 px-3.5 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-cyan/70 focus:bg-bg-tertiary transition-all"
                                            onChange={handleChange}
                                        >
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-text-secondary">📏 Height (cm)</label>
                                        <Input name="height" type="number" placeholder="175" onChange={handleChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-text-secondary">⚖️ Weight (kg)</label>
                                        <Input name="weight" type="number" placeholder="70" onChange={handleChange} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-text-secondary">🏃 Activity Level</label>
                                    <select
                                        name="activity_level"
                                        className="flex h-11 w-full rounded-lg border border-white/10 bg-bg-tertiary/70 px-3.5 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-cyan/70 focus:bg-bg-tertiary transition-all"
                                        onChange={handleChange}
                                        defaultValue="moderate"
                                    >
                                        <option value="sedentary">Sedentary</option>
                                        <option value="light">Lightly Active</option>
                                        <option value="moderate">Moderately Active</option>
                                        <option value="active">Active</option>
                                        <option value="very_active">Very Active</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-text-secondary">🎯 Your Goal</label>
                                    <select
                                        name="goal"
                                        className="flex h-11 w-full rounded-lg border border-white/10 bg-bg-tertiary/70 px-3.5 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-cyan/70 focus:bg-bg-tertiary transition-all"
                                        onChange={handleChange}
                                        defaultValue="maintenance"
                                    >
                                        <option value="weight_loss">Weight Loss</option>
                                        <option value="weight_gain">Weight Gain</option>
                                        <option value="maintenance">Maintenance</option>
                                        <option value="muscle_gain">Muscle Gain</option>
                                    </select>
                                </div>
                            </div>

                            <Button type="submit" className="w-full h-12" disabled={isLoading}>
                                {isLoading ? "Creating Account..." : "Create Account →"}
                            </Button>
                        </form>

                        <div className="mt-6 text-center">
                            <p className="text-text-secondary text-sm">
                                Already have an account?{" "}
                                <Link
                                    href="/login"
                                    className="text-accent-secondary font-semibold hover:text-accent-light transition-colors"
                                >
                                    Sign In
                                </Link>
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}
