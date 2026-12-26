"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, ChevronRight, Activity, Utensils, Dumbbell } from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";

// Types for the analysis result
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

interface AnalysisResult {
    report_analysis: {
        summary: string;
        deficiencies: string[];
        risk_level: string;
        abnormal_flags: string[];
    };
    diet_plan: {
        days: PlanDay[];
        notes: string;
    };
    workout_plan: {
        days: PlanDay[];
        notes: string;
    };
    recommendations: string[];
}

import { API_URL } from "@/lib/api";

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.15,
            delayChildren: 0.2
        }
    }
};

const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function UploadSection() {
    const [file, setFile] = useState<File | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<AnalysisResult | null>(null);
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

        setIsAnalyzing(true);
        setResult(null);

        const formData = new FormData();
        formData.append("file", file);

        try {
            // Use the public backend endpoint
            const response = await axios.post(`${API_URL}/public/analyze-report`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            setResult(response.data);
            toast.success("Analysis complete!");
        } catch (error) {
            console.error(error);
            toast.error("Failed to analyze report. Please try again.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <section id="upload" className="py-20 relative z-10 bg-gradient-to-b from-bg-secondary to-bg-primary">
            <div className="max-w-6xl mx-auto px-6">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-5xl font-bold font-poppins mb-6">
                        Instant Health Analysis
                    </h2>
                    <p className="text-text-secondary max-w-2xl mx-auto text-lg">
                        Upload your medical report (PDF or Image) and get an immediate AI-powered breakdown of your health status, plus personalized diet and workout recommendations.
                    </p>
                </div>

                {/* Upload Area */}
                <div className="max-w-2xl mx-auto">
                    <motion.div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        whileHover={{ scale: 1.01 }}
                        animate={{ boxShadow: isDragOver ? "0 0 20px rgba(0,212,255,0.5)" : "0 0 0px rgba(0,212,255,0)" }}
                        className={`
                    relative border-2 border-dashed rounded-3xl p-10 text-center transition-all cursor-pointer overflow-hidden
                    ${isDragOver ? "border-accent-cyan bg-accent-cyan/10" : "border-white/20 hover:border-accent-cyan/50 hover:bg-white/5"}
                    ${file ? "bg-accent-teal/5 border-accent-teal/50" : ""}
                `}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {/* Pulse effect in background when no file */}
                        {!file && !isAnalyzing && (
                            <motion.div
                                className="absolute inset-0 bg-accent-cyan/5 pointer-events-none"
                                animate={{ opacity: [0.1, 0.4, 0.1] }}
                                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                            />
                        )}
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
                                    <div className="w-20 h-20 rounded-full bg-bg-elevated flex items-center justify-center shadow-lg">
                                        <Upload size={32} className="text-accent-cyan" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold mb-2">Click to Upload or Drag & Drop</h3>
                                        <p className="text-text-muted text-sm">Supported formats: PDF, PNG, JPG (Max 10MB)</p>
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
                                    <div className="w-20 h-20 rounded-full bg-accent-teal/20 flex items-center justify-center shadow-lg">
                                        <FileText size={32} className="text-accent-teal" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold mb-1 text-accent-teal">{file.name}</h3>
                                        <p className="text-text-muted text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                    </div>
                                    <div className="flex gap-3 mt-2">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setFile(null); setResult(null); }}
                                            className="px-4 py-2 text-sm text-text-muted hover:text-white transition-colors"
                                        >
                                            Remove
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleUpload(); }}
                                            disabled={isAnalyzing}
                                            className="px-6 py-2 bg-accent-cyan text-bg-primary font-bold rounded-lg shadow-glow-cyan hover:scale-105 transition-all flex items-center gap-2"
                                        >
                                            {isAnalyzing ? <Loader2 className="animate-spin" size={18} /> : "Analyze Now"}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>

                {/* Analysis Results */}
                <AnimatePresence>
                    {result && (
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="show"
                            exit={{ opacity: 0, y: 50 }}
                            className="mt-20 grid lg:grid-cols-3 gap-8"
                        >
                            {/* Health Assessment */}
                            <motion.div variants={itemVariants} className="lg:col-span-3 bg-bg-elevated rounded-3xl p-8 border border-white/10 relative overflow-hidden group">
                                <div className="absolute inset-0 bg-gradient-to-br from-accent-cyan/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                <div className="absolute top-0 right-0 p-4">
                                    <span className={`
                                inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wider
                                ${result.report_analysis.risk_level === 'High' ? 'bg-red-500/20 text-red-500' :
                                            result.report_analysis.risk_level === 'Moderate' ? 'bg-yellow-500/20 text-yellow-500' :
                                                'bg-green-500/20 text-green-500'}
                            `}>
                                        <Activity size={16} />
                                        Risk Level: {result.report_analysis.risk_level}
                                    </span>
                                </div>

                                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                                    <span className="text-3xl">🩺</span> AI Health Assessment
                                </h3>

                                <div className="grid md:grid-cols-2 gap-8">
                                    <div>
                                        <h4 className="font-bold text-accent-cyan mb-3">Analysis Summary</h4>
                                        <p className="text-text-secondary leading-relaxed">
                                            {result.report_analysis.summary}
                                        </p>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-red-400 mb-3">Identified Deficiencies & Flags</h4>
                                        {result.report_analysis.abnormal_flags.length > 0 ? (
                                            <ul className="space-y-2">
                                                {result.report_analysis.abnormal_flags.map((flag, i) => (
                                                    <li key={i} className="flex items-start gap-2 text-text-secondary text-sm">
                                                        <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                                                        {flag}
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-text-muted italic">No major abnormalities detected.</p>
                                        )}
                                    </div>
                                </div>
                            </motion.div>

                            {/* Diet Plan Preview */}
                            <motion.div variants={itemVariants} className="bg-bg-card rounded-3xl p-6 border border-white/5 hover:border-accent-teal/30 transition-all group relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-accent-teal/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                <div className="w-12 h-12 bg-accent-teal/10 rounded-xl flex items-center justify-center text-accent-teal mb-4">
                                    <Utensils size={24} />
                                </div>
                                <h3 className="text-xl font-bold mb-3">Recommended Diet</h3>
                                <p className="text-text-secondary text-sm mb-6 min-h-[60px]">
                                    {result.diet_plan.notes || "A personalized meal plan focusing on nutrient-dense foods to correct deficiencies."}
                                </p>
                                <div className="space-y-3">
                                    <div className="p-3 bg-white/5 rounded-xl text-sm">
                                        <span className="text-accent-teal font-bold block mb-1">Breakfast</span>
                                        {result.diet_plan.days[0]?.meals?.breakfast || "Oatmeal with berries"}
                                    </div>
                                    <div className="p-3 bg-white/5 rounded-xl text-sm">
                                        <span className="text-accent-teal font-bold block mb-1">Lunch</span>
                                        {result.diet_plan.days[0]?.meals?.lunch || "Grilled chicken salad"}
                                    </div>
                                </div>
                            </motion.div>

                            {/* Workout Plan Preview */}
                            <motion.div variants={itemVariants} className="bg-bg-card rounded-3xl p-6 border border-white/5 hover:border-accent-cyan/30 transition-all group relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-accent-cyan/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                <div className="w-12 h-12 bg-accent-cyan/10 rounded-xl flex items-center justify-center text-accent-cyan mb-4">
                                    <Dumbbell size={24} />
                                </div>
                                <h3 className="text-xl font-bold mb-3">Workout Strategy</h3>
                                <p className="text-text-secondary text-sm mb-6 min-h-[60px]">
                                    {result.workout_plan.notes || "A balanced exercise routine tailored to your energy levels and goals."}
                                </p>
                                <div className="space-y-3">
                                    <div className="p-3 bg-white/5 rounded-xl text-sm">
                                        <span className="text-accent-cyan font-bold block mb-1">Focus</span>
                                        {result.workout_plan.days[0]?.focus || "Full Body Strength"}
                                    </div>
                                    <div className="p-3 bg-white/5 rounded-xl text-sm">
                                        <span className="text-accent-cyan font-bold block mb-1">Exercises</span>
                                        {result.workout_plan.days[0]?.exercises?.slice(0, 2).map((e: WorkoutExercise) => e.name).join(", ") || "Pushups, Squats"}
                                    </div>
                                </div>
                            </motion.div>

                            {/* Save / Register CTA */}
                            <motion.div variants={itemVariants} className="lg:col-span-3 mt-8 text-center p-8 bg-gradient-to-r from-accent-cyan/10 to-accent-teal/10 rounded-3xl border border-accent-cyan/20">
                                <h3 className="text-2xl font-bold mb-2">Want to save this detailed plan?</h3>
                                <p className="text-text-secondary mb-6">Create a free account to track your progress and access full 7-day plans.</p>
                                <button
                                    onClick={() => window.location.href = '/register'}
                                    className="px-8 py-3 bg-gradient-to-r from-accent-cyan to-accent-teal text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-transform"
                                >
                                    Save Results & Create Account
                                </button>
                            </motion.div>

                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </section>
    );
}
