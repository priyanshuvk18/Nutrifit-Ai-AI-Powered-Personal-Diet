"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL } from "@/lib/api";
import { useParams } from "next/navigation";
import { AlertTriangle, Phone, Activity, Heart, Shield } from "lucide-react";
import QRCode from "react-qr-code";

/**
 * PUBLIC Emergency Page
 * Does NOT share layout with dashboard.
 * Optimized for mobile and quick reading.
 */
interface EmergencyContact {
    name: string;
    relation: string;
    phone: string;
}

interface EmergencyCardData {
    full_name?: string;
    age?: number;
    blood_group?: string;
    organ_donor?: boolean;
    allergies?: string[];
    medical_conditions?: string[];
    current_medications?: string[];
    emergency_contacts?: EmergencyContact[];
    [key: string]: unknown;
}

export default function EmergencyPage() {
    const params = useParams();
    const id = params?.id as string;

    const [data, setData] = useState<EmergencyCardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!id) return;

        const fetchEmergencyInfo = async () => {
            try {
                const res = await axios.get(`${API_URL}/health-card/public/${id}`);
                setData(res.data);
            } catch (err) {
                console.error("Failed to load emergency info", err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchEmergencyInfo();
    }, [id]);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-red-50">
            <div className="animate-pulse flex flex-col items-center gap-4">
                <Activity className="w-12 h-12 text-red-600 animate-bounce" />
                <h2 className="text-xl font-bold text-red-800">Fetching Emergency Data...</h2>
            </div>
        </div>
    );

    if (error || !data) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6 text-center">
            <div>
                <AlertTriangle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-gray-800">Profile Not Found</h1>
                <p className="text-gray-500 mt-2">The emergency ID is invalid or the profile is private.</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-100 font-sans">
            {/* Critical Header */}
            <header className="bg-red-600 text-white p-6 shadow-lg">
                <div className="max-w-md mx-auto">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Shield className="w-8 h-8" />
                            <h1 className="text-2xl font-black uppercase tracking-wider">Medical ID</h1>
                        </div>
                        <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                            EMERGENCY MODE
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4 space-y-4 -mt-4 relative z-10">

                {/* Identity Card */}
                <div className="bg-white rounded-xl shadow-md overflow-hidden border-t-4 border-teal-500">
                    <div className="p-6">
                        <h2 className="text-sm text-gray-500 font-bold uppercase mb-1">Patient Name</h2>
                        <div className="text-3xl font-bold text-gray-900">{data.full_name}</div>
                        <div className="flex items-center gap-6 mt-4">
                            <div>
                                <div className="text-xs text-gray-500 uppercase font-bold">Age</div>
                                <div className="text-xl font-semibold">{data.age || "N/A"}</div>
                            </div>
                            <div>
                                <div className="text-xs text-gray-500 uppercase font-bold">Blood Type</div>
                                <div className="text-xl font-black text-red-600 bg-red-50 px-2 rounded">
                                    {data.blood_group || "Unknown"}
                                </div>
                            </div>
                            {data.organ_donor && (
                                <div className="ml-auto">
                                    <div className="flex flex-col items-center text-pink-600">
                                        <Heart className="w-6 h-6 fill-current" />
                                        <span className="text-[10px] font-bold uppercase mt-1">Donor</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Critical Medical Info */}
                <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
                    <div>
                        <h3 className="flex items-center gap-2 text-lg font-bold text-gray-800 mb-3">
                            <AlertTriangle className="w-5 h-5 text-orange-500" />
                            Allergies
                        </h3>
                        {data.allergies && data.allergies.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {data.allergies.map((allergy: string, idx: number) => (
                                    <span key={idx} className="bg-orange-50 text-orange-800 px-3 py-1 rounded-full font-semibold border border-orange-100">
                                        {allergy}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-400 italic">None listed</p>
                        )}
                    </div>

                    <div className="border-t pt-4">
                        <h3 className="flex items-center gap-2 text-lg font-bold text-gray-800 mb-3">
                            <Activity className="w-5 h-5 text-blue-500" />
                            Medical Conditions
                        </h3>
                        {data.medical_conditions && data.medical_conditions.length > 0 ? (
                            <ul className="list-disc list-inside space-y-1 text-gray-700 font-medium">
                                {data.medical_conditions.map((cond: string, idx: number) => (
                                    <li key={idx}>{cond}</li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-400 italic">None listed</p>
                        )}
                    </div>

                    {data.current_medications && data.current_medications.length > 0 && (
                        <div className="border-t pt-4">
                            <h3 className="text-sm text-gray-500 font-bold uppercase mb-2">Current Medications</h3>
                            <ul className="space-y-1 text-gray-700">
                                {data.current_medications.map((med: string, idx: number) => (
                                    <li key={idx}>• {med}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                {/* Emergency Contacts */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Phone className="w-5 h-5 text-green-600" />
                        Emergency Contacts
                    </h3>

                    <div className="space-y-4">
                        {data.emergency_contacts && data.emergency_contacts.length > 0 ? (
                            data.emergency_contacts.map((contact: EmergencyContact, idx: number) => (
                                <div key={idx} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                                    <div>
                                        <div className="font-bold text-gray-900">{contact.name}</div>
                                        <div className="text-xs text-gray-500 uppercase">{contact.relation}</div>
                                    </div>
                                    <a
                                        href={`tel:${contact.phone}`}
                                        className="bg-green-600 text-white p-2 rounded-full shadow hover:bg-green-700 transition"
                                    >
                                        <Phone className="w-4 h-4" />
                                    </a>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-400 italic">No contacts added</p>
                        )}
                    </div>
                </div>

                {/* QR Code Section */}
                <div className="bg-white rounded-xl shadow-sm p-6 text-center">
                    <h3 className="text-sm text-gray-500 font-bold uppercase mb-4">Patient QR Code</h3>
                    <div className="bg-white p-2 border-2 border-dashed border-gray-300 rounded-lg inline-block">
                        <QRCode value={window.location.href} size={120} />
                    </div>
                </div>

                <div className="text-center text-xs text-gray-400 pt-6 pb-10">
                    Powered by NutriFit AI Health System
                </div>
            </main>
        </div>
    );
}
