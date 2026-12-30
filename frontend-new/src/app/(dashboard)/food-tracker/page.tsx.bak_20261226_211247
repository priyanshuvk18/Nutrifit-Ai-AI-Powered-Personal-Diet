"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { motion, AnimatePresence } from "framer-motion";
import { Utensils, Search, Plus, Trash2, Loader2, Sparkles, X } from "lucide-react";
import toast from "react-hot-toast";
import axios from "axios";
import { API_URL, getApiErrorMessage } from "@/lib/api";
import NutrientCloud from "@/components/three/NutrientCloud";

interface FoodLogEntry {
    id: string;
    food_name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    meal_type: string;
    date: string;
}

interface AnalysisResult {
    food_name: string;
    nutrition: {
        calories: number;
        protein_g: number;
        carbs_g: number;
        fat_g: number;
        serving_size: string;
    };
    category: string;
}

export default function FoodTrackerPage() {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [loggedFoods, setLoggedFoods] = useState<FoodLogEntry[]>([]);
    const [summary, setSummary] = useState({
        total_calories: 0,
        total_protein: 0,
        total_carbs: 0,
        total_fat: 0
    });

    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [mealType, setMealType] = useState("lunch");


    useEffect(() => {
        setMounted(true);
        fetchLogs();
    }, []);

    const handleUnauthorized = () => {
        localStorage.removeItem("token");
        router.push("/login");
        toast.error("Session expired. Please login again.");
    };

    const fetchLogs = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                router.push("/login");
                return;
            }

            const response = await axios.get(`${API_URL}/food-logs`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setLoggedFoods(response.data.logs);
            setSummary(response.data.summary);
        } catch (error: unknown) {
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                handleUnauthorized();
                return;
            }
            console.error("Error fetching logs:", error);
            toast.error("Failed to load food logs");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearchAndAnalyze = async (query?: string) => {
        const name = query || searchQuery;
        if (!name.trim()) return;

        setIsAnalyzing(true);
        setAnalysisResult(null);

        try {
            const token = localStorage.getItem("token");
            const response = await axios.post(
                `${API_URL}/search-food?food_name=${encodeURIComponent(name)}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data && response.data.found) {
                setAnalysisResult(response.data);
                toast.success(`Analysis complete for ${name}`);
            } else {
                toast.error(`No specific matches for "${name}", but you can still log a generic entry.`);
                setAnalysisResult({
                    food_name: name,
                    nutrition: {
                        calories: 200,
                        protein_g: 10,
                        carbs_g: 20,
                        fat_g: 8,
                        serving_size: "1 serving"
                    },
                    category: "General"
                });
            }
        } catch (error: unknown) {
            console.error("Analysis error:", error);
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                handleUnauthorized();
            } else {
                toast.error(getApiErrorMessage(error, "The AI analyzer encountered an error. Please try again."));
            }
        } finally {
            setIsAnalyzing(false);
        }
    };

    const logMeal = async () => {
        if (!analysisResult) return;

        try {
            const token = localStorage.getItem("token");
            await axios.post(
                `${API_URL}/log-meal`,
                null,
                {
                    params: {
                        food_name: analysisResult.food_name,
                        meal_type: mealType,
                        calories: analysisResult.nutrition.calories,
                        protein: analysisResult.nutrition.protein_g,
                        carbs: analysisResult.nutrition.carbs_g,
                        fat: analysisResult.nutrition.fat_g
                    },
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            toast.success("Meal logged successfully!");
            setAnalysisResult(null);
            setSearchQuery("");
            fetchLogs();
        } catch (error: unknown) {
            console.error("Logging error:", error);
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                handleUnauthorized();
            } else {
                toast.error("Failed to log meal");
            }
        }
    };

    const deleteLog = async (id: string) => {
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${API_URL}/food-logs/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Entry removed");
            setLoggedFoods(prev => prev.filter(f => f.id !== id));
            fetchLogs();
        } catch (error: unknown) {
            console.error("Delete error:", error);
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                handleUnauthorized();
            } else {
                toast.error("Failed to delete entry");
            }
        }
    };

    if (!mounted) return null;

    return (
        <div className="min-h-screen pb-12 bg-bg-primary">
            <div className="max-w-6xl mx-auto px-4 mt-8 lg:mt-12">
                <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <motion.h1
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-4xl font-bold font-poppins flex items-center gap-3"
                        >
                            Food <span className="text-accent-teal">Tracker</span> <Utensils className="text-accent-teal" />
                        </motion.h1>
                        <p className="text-text-secondary mt-2">Log your meals and monitor your daily nutrition with AI.</p>
                    </div>

                    <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                        {['breakfast', 'lunch', 'dinner', 'snack'].map(type => (
                            <button
                                key={type}
                                onClick={() => setMealType(type)}
                                className={`px-4 py-1.5 rounded-lg text-xs capitalize transition-all ${mealType === type ? 'bg-accent-teal text-white shadow-glow-teal' : 'text-text-muted hover:text-white'
                                    }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        {/* Analyzer Section */}
                        <Card className="border-accent-teal/20 overflow-hidden relative">
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-2">
                                    <Sparkles size={18} className="text-accent-cyan" /> Analyze Meal
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col md:flex-row gap-3">
                                    <div className="relative flex-1">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                                        <Input
                                            className="pl-10 h-12"
                                            placeholder="Example: Grilled salmon with broccoli"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSearchAndAnalyze()}
                                        />
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            onClick={() => handleSearchAndAnalyze()}
                                            disabled={isAnalyzing || !searchQuery}
                                            className="h-12 shadow-glow-teal px-8"
                                        >
                                            {isAnalyzing ? <Loader2 className="animate-spin" size={20} /> : "Analyze"}
                                        </Button>
                                    </div>
                                </div>

                                <AnimatePresence>
                                    {analysisResult && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="mt-6 pt-6 border-t border-white/10"
                                        >
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <h3 className="text-xl font-bold text-accent-cyan">{analysisResult.food_name}</h3>
                                                    <p className="text-xs text-text-muted capitalize">{analysisResult.category} • {analysisResult.nutrition.serving_size}</p>
                                                </div>
                                                <button onClick={() => setAnalysisResult(null)} className="text-text-muted hover:text-white">
                                                    <X size={18} />
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-4 gap-4 mb-6">
                                                <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                                                    <p className="text-lg font-bold">{analysisResult.nutrition.calories}</p>
                                                    <p className="text-[10px] uppercase tracking-tighter text-text-muted">Calories</p>
                                                </div>
                                                <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                                                    <p className="text-lg font-bold">{analysisResult.nutrition.protein_g}g</p>
                                                    <p className="text-[10px] uppercase tracking-tighter text-text-muted">Protein</p>
                                                </div>
                                                <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                                                    <p className="text-lg font-bold">{analysisResult.nutrition.carbs_g}g</p>
                                                    <p className="text-[10px] uppercase tracking-tighter text-text-muted">Carbs</p>
                                                </div>
                                                <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                                                    <p className="text-lg font-bold">{analysisResult.nutrition.fat_g}g</p>
                                                    <p className="text-[10px] uppercase tracking-tighter text-text-muted">Fat</p>
                                                </div>
                                            </div>

                                            <Button className="w-full" onClick={logMeal}>
                                                Log to {mealType}
                                            </Button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className="mt-4 flex flex-wrap gap-2">
                                    {["Apple", "Egg", "Milk", "Chicken", "Rice"].map(item => (
                                        <button
                                            key={item}
                                            className="px-3 py-1 text-[10px] border border-white/10 rounded-full text-text-secondary hover:border-accent-teal hover:text-white transition-all"
                                            onClick={() => {
                                                setSearchQuery(item);
                                                handleSearchAndAnalyze(item);
                                            }}
                                        >
                                            + {item}
                                        </button>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Logs List */}
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle>Today&apos;s Nutrition Activity</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {isLoading ? (
                                    <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-accent-teal" /></div>
                                ) : loggedFoods.length === 0 ? (
                                    <div className="py-20 text-center border border-dashed border-white/10 rounded-2xl">
                                        <Utensils className="mx-auto text-white/10 mb-3" size={40} />
                                        <p className="text-text-muted">No meal entries found for today.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {loggedFoods.map((log) => (
                                            <div
                                                key={log.id}
                                                className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 group hover:border-white/10 transition-all shadow-sm"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${log.meal_type === 'breakfast' ? 'bg-orange-500/10 text-orange-500' :
                                                        log.meal_type === 'lunch' ? 'bg-accent-teal/10 text-accent-teal' :
                                                            log.meal_type === 'dinner' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-pink-500/10 text-pink-500'
                                                        }`}>
                                                        <Utensils size={20} />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-medium text-sm">{log.food_name}</h4>
                                                        <p className="text-[10px] text-text-tertiary uppercase font-semibold">
                                                            {log.meal_type} • {log.protein}g P • {log.carbs}g C • {log.fat}g F
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="text-right">
                                                        <p className="font-bold text-accent-cyan">{log.calories} <span className="text-[10px] font-normal text-text-muted">KCAL</span></p>
                                                    </div>
                                                    <button
                                                        onClick={() => deleteLog(log.id)}
                                                        className="p-2 text-text-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar Stats */}
                    <div className="space-y-6">
                        <Card className="bg-gradient-to-br from-bg-card to-accent-teal/5 border-accent-teal/20 sticky top-24">
                            <CardHeader>
                                <CardTitle className="text-lg">Daily Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="relative overflow-hidden">
                                <div className="absolute inset-0 opacity-20 pointer-events-none">
                                    <NutrientCloud />
                                </div>
                                <div className="relative z-10 space-y-6">
                                    <div>
                                        <div className="flex justify-between text-sm mb-2">
                                            <span className="text-text-secondary">Calories Intake</span>
                                            <span className="font-bold">{summary.total_calories} / 2200 kcal</span>
                                        </div>
                                        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${Math.min((summary.total_calories / 2200) * 100, 100)}%` }}
                                                className="h-full bg-gradient-to-r from-accent-teal to-accent-cyan shadow-[0_0_10px_rgba(0,212,255,0.3)]"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4">
                                        <div className="p-4 rounded-xl bg-white/5 border border-white/5 backdrop-blur-md">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-xs text-text-muted uppercase">Protein</span>
                                                <span className="text-xs font-bold text-accent-teal">{summary.total_protein.toFixed(1)}g / 150g</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                                <div className="h-full bg-accent-teal" style={{ width: `${Math.min((summary.total_protein / 150) * 100, 100)}%` }} />
                                            </div>
                                        </div>
                                        <div className="p-4 rounded-xl bg-white/5 border border-white/5 backdrop-blur-md">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-xs text-text-muted uppercase">Carbohydrates</span>
                                                <span className="text-xs font-bold text-accent-cyan">{summary.total_carbs.toFixed(1)}g / 275g</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                                <div className="h-full bg-accent-cyan" style={{ width: `${Math.min((summary.total_carbs / 275) * 100, 100)}%` }} />
                                            </div>
                                        </div>
                                        <div className="p-4 rounded-xl bg-white/5 border border-white/5 backdrop-blur-md">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-xs text-text-muted uppercase">Healthy Fats</span>
                                                <span className="text-xs font-bold text-orange-400">{summary.total_fat.toFixed(1)}g / 70g</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                                <div className="h-full bg-orange-400" style={{ width: `${Math.min((summary.total_fat / 70) * 100, 100)}%` }} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-white/10">
                                        <p className="text-[11px] text-text-muted text-center italic">
                                            &ldquo;Analyze every meal to get a precise breakdown of nutrients for your body&apos;s recovery.&rdquo;
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
