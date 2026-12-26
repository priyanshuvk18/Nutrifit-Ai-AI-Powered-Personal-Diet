"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import axios from "axios";
import { AlertTriangle, MapPin, Activity, Info } from "lucide-react";
import { toast } from "react-hot-toast";

// Dynamically import the map to avoid SSR issues with Leaflet
const OutbreakMap = dynamic(() => import("@/components/dashboard/OutbreakMap"), {
    ssr: false,
    loading: () => <div className="h-[600px] w-full bg-gray-100 animate-pulse rounded-xl flex items-center justify-center text-gray-400">Loading Map Engine...</div>
});

import { API_URL } from "@/lib/api";

interface OutbreakAlert {
    id?: string;
    disease_type?: string;
    location?: string;
    risk_level?: string;
    severity?: string;
    case_count?: number;
    message?: string;
    detected_at: string;
    [key: string]: unknown;
}

interface HeatmapPoint {
    lat: number;
    lng: number;
    intensity: number;
    disease: string;
}

export default function OutbreakPage() {
    const [alerts, setAlerts] = useState<OutbreakAlert[]>([]);
    const [heatmapData, setHeatmapData] = useState<HeatmapPoint[]>([]);
    const [loading, setLoading] = useState(true);

    const [reportForm, setReportForm] = useState({
        location: "Mumbai",
        disease_type: "Dengue",
        symptoms: "High fever, joint pain",
        severity: "moderate",
        latitude: 19.0760,
        longitude: 72.8777
    });

    const fetchData = async () => {
        try {
            const [alertsRes, heatmapRes] = await Promise.all([
                axios.get(`${API_URL}/outbreak/alerts`),
                axios.get(`${API_URL}/outbreak/heatmap`)
            ]);
            setAlerts(alertsRes.data);
            setHeatmapData(heatmapRes.data);
        } catch (error) {
            console.error("Error fetching outbreak data:", error);
            // toast.error("Failed to load outbreak data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // Poll every 30 seconds for real-time updates
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleReportSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const symptomsList = reportForm.symptoms.split(",").map(s => s.trim());

            await axios.post(`${API_URL}/outbreak/report`, {
                location: reportForm.location,
                latitude: reportForm.latitude,
                longitude: reportForm.longitude,
                disease_type: reportForm.disease_type,
                symptoms: symptomsList,
                severity: reportForm.severity,
                status: "verified"
            }, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });

            toast.success("Disease report submitted successfully!");
            fetchData(); // Refresh data
        } catch (error) {
            console.error("Error submitting report:", error);
            toast.error("Failed to submit report");
        }
    };

    return (
        <div className="p-6 md:p-10 min-h-screen bg-gray-50/50 space-y-8">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <Activity className="w-8 h-8 text-red-600" />
                        Disease Outbreak Monitor
                    </h1>
                    <p className="text-gray-500 mt-2">Real-time AI surveillance and prediction system</p>
                </div>

                {alerts.length > 0 && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-3 animate-pulse">
                        <AlertTriangle className="w-5 h-5" />
                        <span className="font-semibold">{alerts.length} Active Outbreak Alerts!</span>
                    </div>
                )}
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Map Area */}
                <div className="lg:col-span-2 space-y-6">
                    <OutbreakMap data={heatmapData} />

                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <Info className="w-5 h-5 text-blue-500" />
                            About Feature
                        </h2>
                        <p className="text-gray-600">
                            This dashboard uses AI to analyze incoming hospital reports and patient data to detect unusual spikes in disease patterns.
                            The heatmap updates in real-time, allowing authorities to visualize hotspots and take preventive action before an outbreak spreads.
                        </p>
                    </div>
                </div>

                {/* Sidebar: Alerts & Reporting */}
                <div className="space-y-8">
                    {/* Active Alerts List */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-orange-500" />
                            Live Alerts
                        </h3>

                        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                            {loading ? (
                                <p className="text-gray-400 text-sm">Scanning for outbreaks...</p>
                            ) : alerts.length === 0 ? (
                                <p className="text-gray-500 text-sm">No active outbreaks detected. System normal.</p>
                            ) : (
                                alerts.map((alert, idx) => (
                                    <div key={idx} className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-md">
                                        <div className="flex justify-between items-start">
                                            <h4 className="font-bold text-red-800">{alert.disease_type} Alert</h4>
                                            <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full uppercase font-bold">
                                                {alert.risk_level}
                                            </span>
                                        </div>
                                        <p className="text-sm text-red-700 mt-1">{alert.message}</p>
                                        <div className="mt-2 flex items-center gap-2 text-xs text-red-600">
                                            <MapPin className="w-3 h-3" />
                                            {alert.location} • {new Date(alert.detected_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Report Form (Simulation) */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Simulate Report</h3>
                        <form onSubmit={handleReportSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="disease_type" className="block text-sm font-medium text-gray-700 mb-1">Disease Type</label>
                                <select
                                    id="disease_type"
                                    name="disease_type"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:outline-none text-gray-900 bg-white"
                                    value={reportForm.disease_type}
                                    onChange={(e) => setReportForm({ ...reportForm, disease_type: e.target.value })}
                                >
                                    <option value="Dengue">Dengue</option>
                                    <option value="Malaria">Malaria</option>
                                    <option value="Covid-19">Covid-19</option>
                                    <option value="Flu">Flu</option>
                                    <option value="Unknown">Unknown Fever</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">City</label>
                                    <input
                                        id="city"
                                        name="city"
                                        type="text"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:outline-none text-gray-900 bg-white"
                                        value={reportForm.location}
                                        onChange={(e) => setReportForm({ ...reportForm, location: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="severity" className="block text-sm font-medium text-gray-700 mb-1">Severity</label>
                                    <select
                                        id="severity"
                                        name="severity"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:outline-none text-gray-900 bg-white"
                                        value={reportForm.severity}
                                        onChange={(e) => setReportForm({ ...reportForm, severity: e.target.value })}
                                    >
                                        <option value="mild">Mild</option>
                                        <option value="moderate">Moderate</option>
                                        <option value="severe">Severe</option>
                                        <option value="critical">Critical</option>
                                    </select>
                                </div>
                            </div>

                            {/* Hidden Lat/Lng simulation for simplicity - in real app would use geocoding */}
                            {/* We just update lat/lng slightly based on city or random to show heatmap effect if needed */}

                            <button
                                type="submit"
                                className="w-full py-2 px-4 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-lg shadow-md transition-colors flex items-center justify-center gap-2"
                            >
                                <Activity className="w-4 h-4" />
                                Submit Report
                            </button>
                            <p className="text-xs text-gray-500 text-center">
                                *Submitting multiple reports for the same location will trigger the AI outbreak detector.
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
