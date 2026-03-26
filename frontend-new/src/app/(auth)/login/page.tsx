"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import axios from "axios";
import { ArrowRight, Mail, Lock } from "lucide-react";

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.15, delayChildren: 0.2 }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 24, scale: 0.97 },
    show: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { type: "spring" as const, stiffness: 280, damping: 22 }
    }
};

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await axios.post("http://127.0.0.1:8000/api/auth/login", {
                email,
                password,
            });

            if (response.data.access_token) {
                localStorage.setItem("token", response.data.access_token);
                toast.success("Welcome back!");
                router.push("/dashboard");
            }
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Login failed. Please check your credentials.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated floating background orbs */}
            <div className="absolute top-[-10%] right-[-5%] w-72 h-72 rounded-full bg-accent-cyan/10 blur-[80px] animate-float pointer-events-none" />
            <div className="absolute bottom-[-10%] left-[-5%] w-80 h-80 rounded-full bg-accent-teal/10 blur-[100px] animate-float-delayed pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-accent-cyan/5 blur-[120px] animate-pulse-slow pointer-events-none" />

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="w-full max-w-md relative z-10"
            >
                {/* Logo / Brand */}
                <motion.div variants={itemVariants} className="text-center mb-8">
                    <div className="inline-flex items-center gap-3 mb-2">
                        <motion.div
                            whileHover={{ scale: 1.15, rotate: -8 }}
                            transition={{ type: "spring", stiffness: 400, damping: 12 }}
                            className="w-12 h-12 bg-gradient-to-br from-accent-teal to-accent-cyan rounded-xl flex items-center justify-center text-2xl shadow-glow-teal"
                        >
                            🥗
                        </motion.div>
                        <h1 className="text-3xl font-bold font-poppins bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                            NutriFit AI
                        </h1>
                    </div>
                    <p className="text-text-secondary mt-1">AI-Powered Personal Diet &amp; Fitness Planner</p>
                </motion.div>

                {/* Card */}
                <motion.div variants={itemVariants}>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-center">Welcome Back</CardTitle>
                            <p className="text-center text-text-tertiary text-sm mt-1">
                                Sign in to continue your health journey
                            </p>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleLogin} className="space-y-5">
                                {/* Email field */}
                                <motion.div variants={itemVariants} className="space-y-2">
                                    <label className="text-sm font-medium text-text-secondary flex items-center gap-2">
                                        <Mail size={14} className="text-accent-cyan" />
                                        Email Address
                                    </label>
                                    <Input
                                        type="email"
                                        placeholder="your@email.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </motion.div>

                                {/* Password field */}
                                <motion.div variants={itemVariants} className="space-y-2">
                                    <label className="text-sm font-medium text-text-secondary flex items-center gap-2">
                                        <Lock size={14} className="text-accent-cyan" />
                                        Password
                                    </label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </motion.div>

                                {/* Submit button */}
                                <motion.div variants={itemVariants}>
                                    <motion.div
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        <Button
                                            type="submit"
                                            className="w-full h-12 relative overflow-hidden group"
                                            disabled={isLoading}
                                        >
                                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-[150%] skew-x-[-20deg] group-hover:animate-shine" />
                                            <span className="relative z-10 flex items-center justify-center gap-2">
                                                {isLoading ? (
                                                    "Signing In..."
                                                ) : (
                                                    <>
                                                        Sign In
                                                        <motion.span
                                                            animate={{ x: [0, 4, 0] }}
                                                            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                                                        >
                                                            <ArrowRight size={18} />
                                                        </motion.span>
                                                    </>
                                                )}
                                            </span>
                                        </Button>
                                    </motion.div>
                                </motion.div>
                            </form>

                            <motion.div variants={itemVariants} className="mt-6 text-center">
                                <p className="text-text-secondary text-sm">
                                    Don&apos;t have an account?{" "}
                                    <Link
                                        href="/register"
                                        className="text-accent-cyan font-semibold hover:text-accent-light transition-colors underline-offset-2 hover:underline"
                                    >
                                        Create Account
                                    </Link>
                                </p>
                            </motion.div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Footer note */}
                <motion.div
                    variants={itemVariants}
                    className="text-center mt-8 pb-4 border-t border-white/5 pt-4"
                >
                    <p className="text-text-muted text-xs">
                        Powered by AI • Made with ❤️ for your health
                    </p>
                </motion.div>
            </motion.div>
        </div>
    );
}
