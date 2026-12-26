"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, ChevronRight, Activity, Utensils, Dumbbell, Save } from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

// Types for the API responses (Exported for reuse if needed, but keeping local for now)
interface MedicalReport {
    id: string;
    filename: string;
    risk_level: string;
    analysis_summary: string;
    deficiencies: string[];
    abnormal_flags: string[];
}

interface WorkoutExercise {
    name: string;
    [key: string]: unknown;
}

interface MealPlan {
    breakfast?: string;
    lunch?: string;
    dinner?: string;
    snacks?: string;
    [key: string]: unknown;
}

interface PlanDay {
    focus?: string;
    meals?: MealPlan;
    exercises?: WorkoutExercise[];
    [key: string]: unknown;
}

interface GeneratedPlans {
    diet_plan: {
        days: PlanDay[];
        notes: string;
    };
    workout_plan: {
        days: PlanDay[];
        notes: string;
    };
}

import { API_URL, getApiErrorMessage } from "@/lib/api";

export default function MedicalReportUploader() {
    const [file, setFile] = useState<File | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [report, setReport] = useState<MedicalReport | null>(null);
    const [plans, setPlans] = useState<GeneratedPlans | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setIsUploading(true);
        setReport(null);
        setPlans(null);

        const formData = new FormData();
        formData.append("file", file);

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                toast.error("Please log in to upload reports");
                return;
            }

            // 1. Upload Report
            const uploadResponse = await axios.post(`${API_URL}/upload-report`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    "Authorization": `Bearer ${token}`
                },
            });

            const reportData = uploadResponse.data;
            setReport({
                id: reportData.report_id,
                filename: file.name,
                risk_level: reportData.risk_level,
                analysis_summary: reportData.ai_analysis.summary,
                deficiencies: reportData.ai_analysis.deficiencies || [],
                abnormal_flags: reportData.abnormal_flags || []
            });

            toast.success("Report analyzed successfully!");

            // Auto-trigger plan generation
            generatePlans(reportData.report_id);

        } catch (error: unknown) {
            console.error(error);
            toast.error(getApiErrorMessage(error, "Failed to analyze report"));
            setIsUploading(false);
        }
    };

    const generatePlans = async (reportId: string) => {
        setIsGenerating(true);
        try {
            const token = localStorage.getItem("token");
            const planResponse = await axios.post(`${API_URL}/generate-plan?report_id=${reportId}`, {}, {
                headers: {
                    "Authorization": `Bearer ${token}`
                },
            });

            setPlans({
                diet_plan: planResponse.data.diet_plan,
                workout_plan: planResponse.data.workout_plan
            });
            toast.success("Personalized plans generated!");
        } catch (error) {
            console.error("Plan generation error", error);
            toast.error("Failed to generate plans");
        } finally {
            setIsUploading(false);
            setIsGenerating(false);
        }
    }

    return (
        <div className="w-full">
            <div className="grid lg:grid-cols-3 gap-8">
                {/* Upload Area */}
                <div className="lg:col-span-3">
                    <Card className="border-dashed border-2 bg-white/5 border-white/10 overflow-hidden">
                        <CardContent className="p-0">
                            <motion.div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`
                                    p-12 text-center transition-all cursor-pointer
                                    ${isDragOver ? "bg-accent-cyan/10" : "hover:bg-white/5"}
                                    ${file ? "bg-accent-teal/5" : ""}
                                `}
                                onClick={() => !isUploading && fileInputRef.current?.click()}
                            >
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    className="hidden"
                                    accept=".pdf,.png,.jpg,.jpeg"
                                />

                                <AnimatePresence mode="wait">
                                    {!file ? (
                                        <motion.div
                                            key="prompt"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="flex flex-col items-center gap-4"
                                        >
                                            <div className="w-16 h-16 rounded-full bg-bg-elevated flex items-center justify-center shadow-lg mx-auto">
                                                <Upload size={32} className="text-accent-cyan" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold mb-2">Drop your report here</h3>
                                                <p className="text-text-muted text-sm">PDF, PNG, JPG (Max 10MB)</p>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="file"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="flex flex-col items-center gap-4"
                                        >
                                            <div className="w-16 h-16 rounded-full bg-accent-teal/20 flex items-center justify-center shadow-lg mx-auto">
                                                <FileText size={32} className="text-accent-teal" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold mb-1 text-accent-teal">{file.name}</h3>
                                                <p className="text-text-muted text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                            </div>

                                            {!isUploading && !report && (
                                                <div className="flex gap-3 mt-4 justify-center">
                                                    <Button
                                                        variant="ghost"
                                                        onClick={(e) => { e.stopPropagation(); setFile(null); }}
                                                    >
                                                        Change File
                                                    </Button>
                                                    <Button
                                                        onClick={(e) => { e.stopPropagation(); handleUpload(); }}
                                                        className="shadow-glow-cyan"
                                                    >
                                                        Analyze Report
                                                    </Button>
                                                </div>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {isUploading && (
                                    <div className="mt-8 max-w-md mx-auto">
                                        <div className="relative h-24 flex items-center justify-center mb-6">
                                            {/* AI Molecular Loader Animation */}
                                            {[...Array(3)].map((_, i) => (
                                                <motion.div
                                                    key={i}
                                                    className="absolute inset-0 border-2 border-accent-cyan/20 rounded-full"
                                                    animate={{
                                                        rotate: 360,
                                                        scale: [1, 1.1, 1],
                                                        opacity: [0.2, 0.5, 0.2]
                                                    }}
                                                    transition={{
                                                        duration: 3 + i,
                                                        repeat: Infinity,
                                                        ease: "linear"
                                                    }}
                                                />
                                            ))}
                                            <motion.div
                                                animate={{
                                                    scale: [1, 1.2, 1],
                                                    opacity: [0.5, 1, 0.5]
                                                }}
                                                transition={{ duration: 1.5, repeat: Infinity }}
                                                className="relative z-10"
                                            >
                                                <Activity size={40} className="text-accent-teal" />
                                            </motion.div>
                                            <div className="absolute inset-0 bg-accent-cyan/5 blur-3xl rounded-full animate-pulse" />
                                        </div>

                                        <div className="flex flex-col items-center gap-3 text-accent-cyan mb-4">
                                            <span className="font-bold tracking-widest uppercase text-xs">
                                                {isGenerating ? "Synthesizing Bio-Plans" : "Decoding Biomarkers"}
                                            </span>
                                            <div className="flex gap-1">
                                                {[0, 1, 2].map(i => (
                                                    <motion.div
                                                        key={i}
                                                        className="w-1.5 h-1.5 rounded-full bg-accent-cyan"
                                                        animate={{ opacity: [0.2, 1, 0.2] }}
                                                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10">
                                            <motion.div
                                                className="h-full bg-gradient-to-r from-accent-cyan to-accent-teal shadow-[0_0_15px_rgba(45,212,191,0.5)]"
                                                initial={{ width: "0%" }}
                                                animate={{ width: isGenerating ? "95%" : "70%" }}
                                                transition={{ duration: 5, ease: "easeOut" }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </CardContent>
                    </Card>
                </div>

                {/* Results Section */}
                <AnimatePresence>
                    {report && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="lg:col-span-3 grid lg:grid-cols-3 gap-8"
                        >
                            {/* Health Summary Card */}
                            <div className="lg:col-span-3">
                                <Card className="bg-bg-elevated border-l-4 border-l-accent-cyan">
                                    <CardHeader>
                                        <div className="flex justify-between items-center">
                                            <CardTitle className="flex items-center gap-3">
                                                <Activity className="text-accent-cyan" />
                                                Analysis Results
                                            </CardTitle>
                                            <span className={`
                                                px-4 py-1 rounded-full text-sm font-bold uppercase
                                                ${report.risk_level === 'High' ? 'bg-red-500/20 text-red-500' :
                                                    report.risk_level === 'Moderate' ? 'bg-yellow-500/20 text-yellow-500' :
                                                        'bg-green-500/20 text-green-500'}
                                            `}>
                                                {report.risk_level} Risk
                                            </span>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="grid md:grid-cols-2 gap-8">
                                        <div>
                                            <h4 className="font-bold text-white mb-2">Summary</h4>
                                            <p className="text-text-secondary">{report.analysis_summary}</p>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-white mb-2">Flags & Deficiencies</h4>
                                            {report.abnormal_flags.length > 0 || report.deficiencies.length > 0 ? (
                                                <ul className="space-y-2">
                                                    {report.abnormal_flags.map((flag, i) => (
                                                        <li key={`flag-${i}`} className="flex items-start gap-2 text-text-secondary text-sm">
                                                            <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                                                            {flag}
                                                        </li>
                                                    ))}
                                                    {report.deficiencies.map((def, i) => (
                                                        <li key={`def-${i}`} className="flex items-start gap-2 text-text-secondary text-sm">
                                                            <AlertCircle size={16} className="text-yellow-400 shrink-0 mt-0.5" />
                                                            Deficiency: {def}
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <p className="text-text-muted italic">No major issues detected.</p>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Generated Plans */}
                            {plans && (
                                <>
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.2 }}
                                        className="lg:col-span-1"
                                    >
                                        <Card className="h-full hover:border-accent-teal/50 transition-colors">
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2 text-accent-teal">
                                                    <Utensils size={20} /> Diet Plan
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <p className="text-text-secondary text-sm mb-4">{plans.diet_plan.notes}</p>
                                                <div className="space-y-3">
                                                    <div className="p-3 bg-white/5 rounded-lg text-sm">
                                                        <strong className="block text-accent-teal mb-1">Breakfast</strong>
                                                        {plans.diet_plan.days[0]?.meals?.breakfast || "N/A"}
                                                    </div>
                                                    <div className="p-3 bg-white/5 rounded-lg text-sm">
                                                        <strong className="block text-accent-teal mb-1">Lunch</strong>
                                                        {plans.diet_plan.days[0]?.meals?.lunch || "N/A"}
                                                    </div>
                                                    <div className="p-3 bg-white/5 rounded-lg text-sm">
                                                        <strong className="block text-accent-teal mb-1">Dinner</strong>
                                                        {plans.diet_plan.days[0]?.meals?.dinner || "N/A"}
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </motion.div>

                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.3 }}
                                        className="lg:col-span-1"
                                    >
                                        <Card className="h-full hover:border-accent-cyan/50 transition-colors">
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2 text-accent-cyan">
                                                    <Dumbbell size={20} /> Workout Plan
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <p className="text-text-secondary text-sm mb-4">{plans.workout_plan.notes}</p>
                                                <div className="space-y-3">
                                                    <div className="p-3 bg-white/5 rounded-lg text-sm">
                                                        <strong className="block text-accent-cyan mb-1">Focus</strong>
                                                        {plans.workout_plan.days[0]?.focus || "Full Body"}
                                                    </div>
                                                    <div className="p-3 bg-white/5 rounded-lg text-sm">
                                                        <strong className="block text-accent-cyan mb-1">Warmup</strong>
                                                        {plans.workout_plan.days[0]?.exercises?.[0]?.name || "Cardio"}
                                                    </div>
                                                    <div className="p-3 bg-white/5 rounded-lg text-sm">
                                                        <strong className="block text-accent-cyan mb-1">Main Set</strong>
                                                        {plans.workout_plan.days[0]?.exercises?.slice(1, 3).map((e: WorkoutExercise) => e.name).join(", ") || "Strength Training"}
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </motion.div>

                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.4 }}
                                        className="lg:col-span-1 flex flex-col justify-center items-center text-center p-6 bg-gradient-to-br from-bg-card to-accent-teal/10 rounded-2xl border border-white/5"
                                    >
                                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center text-green-500 mb-4 shadow-lg shadow-green-500/20">
                                            <Save size={32} />
                                        </div>
                                        <h3 className="text-xl font-bold mb-2">Saved to Profile!</h3>
                                        <p className="text-text-secondary text-sm mb-6">
                                            This report and your new plans have been saved to your account. You can access them anytime from the dashboard.
                                        </p>
                                        <Button className="w-full" onClick={() => window.location.href = '/dashboard'}>
                                            Back to Dashboard
                                        </Button>
                                    </motion.div>
                                </>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
