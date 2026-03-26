"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";
import {
    FileText,
    Download,
    Calendar,
    ChevronRight,
    Loader2,
    ChefHat
} from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import Link from "next/link";

interface Plan {
    id: string;
    plan_type: string;
    created_date: string;
    goal?: string;
}

const plansContainerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.12, delayChildren: 0.1 }
    }
};

const planCardVariants = {
    hidden: { opacity: 0, y: 28, scale: 0.96 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring" as const, stiffness: 280, damping: 22 } }
};

export default function PlansPage() {
    const [plans, setPlans] = useState<Plan[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [downloadingId, setDownloadingId] = useState<string | null>(null);
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${API_URL}/plans`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPlans(response.data.plans || []);
        } catch (error: any) {
            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                window.location.href = "/login";
                return;
            }
            console.error("Error fetching plans:", error);
            // Fallback data for demo
            setPlans([
                { id: "1", plan_type: "diet", created_date: new Date().toISOString(), goal: "Weight Loss" },
                { id: "2", plan_type: "workout", created_date: new Date().toISOString() }
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownload = async (planId: string, type: string) => {
        setDownloadingId(planId);
        try {
            const token = localStorage.getItem("token");
            const endpoint = type === 'diet'
                ? `${API_URL}/pdf/export-diet-plan/${planId}`
                : `${API_URL}/pdf/export-workout-plan/${planId}`;

            const response = await axios.post(endpoint, {}, {
                headers: { Authorization: `Bearer ${token}` },
                responseType: 'blob'
            });

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${type}_plan_${new Date().toISOString().split('T')[0]}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} plan downloaded!`);
        } catch (error) {
            console.error("Download error:", error);
            toast.error("Failed to download PDF. Please try again.");
        } finally {
            setDownloadingId(null);
        }
    };

    const [isDownloadingSummary, setIsDownloadingSummary] = useState(false);

    const handleDownloadSummary = async () => {
        setIsDownloadingSummary(true);
        try {
            const token = localStorage.getItem("token");
            const response = await axios.post(`${API_URL}/pdf/export-health-summary`, {}, {
                headers: { Authorization: `Bearer ${token}` },
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `health_summary_${new Date().toISOString().split('T')[0]}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.success("Comprehensive health summary downloaded!");
        } catch (error) {
            console.error("Summary download error:", error);
            toast.error("Failed to download health summary.");
        } finally {
            setIsDownloadingSummary(false);
        }
    };

    return (
        <div className="min-h-screen pb-12 bg-bg-primary">
            <Navbar />

            <div className="max-w-5xl mx-auto px-4 mt-12">
                <header className="mb-10 text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent-teal/10 text-accent-teal mb-4 border border-accent-teal/20"
                    >
                        <ChefHat size={32} />
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl font-bold font-poppins"
                    >
                        Your Personalized <span className="text-accent-teal">Plans</span>
                    </motion.h1>
                    <p className="text-text-secondary mt-3 max-w-lg mx-auto">
                        Access and download your AI-generated nutrition and workout strategies customized for your body.
                    </p>
                </header>

                {isLoading ? (
                    <div className="flex justify-center items-center py-20">
                        <Loader2 className="animate-spin text-accent-cyan" size={48} />
                    </div>
                ) : (
                    <motion.div
                        variants={plansContainerVariants}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-1 md:grid-cols-2 gap-6"
                    >
                        {plans.length > 0 ? (
                            plans.map((plan) => (
                                <motion.div
                                    key={plan.id}
                                    variants={planCardVariants}
                                    whileHover={{
                                        y: -6,
                                        rotateX: 2,
                                        rotateY: -2,
                                        scale: 1.01,
                                        transition: { type: "spring", stiffness: 400, damping: 18 }
                                    }}
                                    style={{ transformStyle: "preserve-3d" }}
                                >
                                    <Card className="h-full hover:border-accent-teal/40 transition-colors hover:shadow-[0_8px_40px_rgba(20,184,166,0.12)]">
                                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                                            <div className="flex items-center gap-3">
                                                <motion.div
                                                    whileHover={{ rotate: [0, -10, 10, 0], transition: { duration: 0.4 } }}
                                                    className={`p-2 rounded-lg ${plan.plan_type === 'diet' ? 'bg-orange-400/10 text-orange-400' : 'bg-purple-400/10 text-purple-400'}`}
                                                >
                                                    <FileText size={20} />
                                                </motion.div>
                                                <CardTitle className="text-xl capitalize">{plan.plan_type} Plan</CardTitle>
                                            </div>
                                            <span className="text-xs text-text-muted">ID: {plan.id.slice(-6)}</span>
                                        </CardHeader>
                                        <CardContent className="pt-4">
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-2 text-text-secondary text-sm">
                                                    <Calendar size={16} />
                                                    <span>Created: {new Date(plan.created_date).toLocaleDateString()}</span>
                                                </div>
                                                {plan.goal && (
                                                    <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent-teal/10 text-accent-teal border border-accent-teal/20">
                                                        Goal: {plan.goal}
                                                    </div>
                                                )}
                                                <div className="pt-4 flex gap-3">
                                                    <Button
                                                        className="flex-1"
                                                        onClick={() => handleDownload(plan.id, plan.plan_type)}
                                                        disabled={downloadingId === plan.id}
                                                    >
                                                        {downloadingId === plan.id ? (
                                                            <Loader2 className="animate-spin mr-2" size={18} />
                                                        ) : (
                                                            <Download className="mr-2" size={18} />
                                                        )}
                                                        Download PDF
                                                    </Button>
                                                    <Button variant="secondary" className="px-3">
                                                        <ChevronRight size={18} />
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))
                        ) : (
                            <motion.div variants={planCardVariants} className="col-span-full">
                                <Card className="bg-white/5 border-dashed border-2 py-12 text-center">
                                    <CardContent>
                                        <motion.div
                                            animate={{ y: [0, -10, 0] }}
                                            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                                            className="text-5xl mb-6"
                                        >
                                            📋
                                        </motion.div>
                                        <p className="text-text-secondary mb-6 text-lg">You don&apos;t have any generated plans yet.</p>
                                        <Link href="/reports">
                                            <Button size="lg">Generate New Plan</Button>
                                        </Link>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )}
                    </motion.div>
                )}

                <div className="mt-12">
                    <Card className="bg-gradient-to-r from-bg-card to-accent-cyan/5 border-accent-cyan/20">
                        <CardContent className="p-8">
                            <div className="flex flex-col md:flex-row items-center gap-6">
                                <div className="flex-1">
                                    <h3 className="text-2xl font-bold mb-2">Doctor Health Summary</h3>
                                    <p className="text-text-secondary">Download a comprehensive health summary including your medical reports and AI analysis, formatted specifically for your doctor.</p>
                                </div>
                                <Button
                                    variant="secondary"
                                    size="lg"
                                    className="whitespace-nowrap"
                                    onClick={handleDownloadSummary}
                                    disabled={isDownloadingSummary}
                                >
                                    {isDownloadingSummary ? (
                                        <Loader2 className="animate-spin mr-2" size={18} />
                                    ) : (
                                        <Download className="mr-2" size={18} />
                                    )}
                                    Download Summary
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
