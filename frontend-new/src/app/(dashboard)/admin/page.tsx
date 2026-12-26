"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { Users, FileText, Activity, ShieldAlert, TrendingUp, BarChart3 } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";

import { API_URL } from "@/lib/api";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

interface AdminStats {
    total_users: number;
    total_reports: number;
    recent_activity?: {
        new_users_last_7_days?: number;
        new_reports_last_7_days?: number;
    };
    risk_distribution?: Record<string, number>;
    avg_metrics?: Record<string, number>;
    top_foods?: Array<{ name: string; count: number }>;
    [key: string]: unknown;
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await axios.get(`${API_URL}/admin/stats`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStats(res.data);
            } catch (error) {
                console.error("Error fetching admin stats:", error);
                // Fallback mock data for demo if not admin or error
                setStats({
                    total_users: 124,
                    total_reports: 56,
                    recent_activity: { new_users_last_7_days: 12, new_reports_last_7_days: 8 },
                    risk_distribution: { "Low": 30, "Medium": 15, "High": 5, "Critical": 6 }
                });
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="p-10 text-center">Loading Admin Dashboard...</div>;

    const riskDistribution = stats?.risk_distribution ?? {};
    const riskData = Object.keys(riskDistribution).map((key) => ({
        name: key,
        value: riskDistribution[key],
    }));

    return (
        <div className="p-6 md:p-10 min-h-screen bg-gray-50/50 space-y-8">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <ShieldAlert className="w-8 h-8 text-blue-600" />
                        Admin Command Center
                    </h1>
                    <p className="text-gray-500 mt-2">System Overview & Disease Monitoring</p>
                </div>
                <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-semibold">
                    System Status: Operational
                </div>
            </header>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                            <Users className="w-6 h-6" />
                        </div>
                        <span className="text-xs text-green-600 font-bold flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" /> +{stats?.recent_activity?.new_users_last_7_days || 0}
                        </span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{stats?.total_users || 0}</div>
                    <div className="text-sm text-gray-500">Total Users</div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600">
                            <FileText className="w-6 h-6" />
                        </div>
                        <span className="text-xs text-green-600 font-bold flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" /> +{stats?.recent_activity?.new_reports_last_7_days || 0}
                        </span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{stats?.total_reports || 0}</div>
                    <div className="text-sm text-gray-500">Medical Reports Analyzed</div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center text-orange-600">
                            <Activity className="w-6 h-6" />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{stats?.risk_distribution?.["High"] || 0}</div>
                    <div className="text-sm text-gray-500">High Risk Profiles</div>
                </div>

                <Link href="/outbreak" className="group bg-red-600 p-6 rounded-xl shadow-lg hover:bg-red-700 transition-all cursor-pointer block text-white">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                            <Activity className="w-6 h-6 text-white" />
                        </div>
                        <span className="bg-white/20 px-2 py-1 rounded text-xs font-bold animate-pulse">LIVE</span>
                    </div>
                    <div className="text-2xl font-bold mb-1">Outbreak Map</div>
                    <div className="text-sm text-red-100 group-hover:underline">Monitor Disease Clusters &rarr;</div>
                </Link>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-gray-500" />
                        Patient Risk Distribution
                    </h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                            <PieChart>
                                <Pie
                                    data={riskData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {riskData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <RechartsTooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-center items-center text-center space-y-4">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                        <Users className="w-10 h-10" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">User Management</h3>
                    <p className="text-gray-500 text-sm max-w-xs">Manage registered users, assign roles, and view detailed user profiles.</p>
                    <button className="px-6 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50">
                        View All Users
                    </button>
                </div>
            </div>
        </div>
    );
}
