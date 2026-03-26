"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Scan, User, Clock, ChevronRight, Stethoscope } from "lucide-react";

export default function DoctorDashboard() {
    const router = useRouter();
    const [patientId, setPatientId] = useState("");

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (patientId.trim()) {
            router.push(`/emergency/${patientId.trim()}`);
        }
    };

    // Mock data for recent patients
    const recentPatients = [
        { id: "65c4a...e21", name: "Rahul Sharma", time: "10 mins ago", condition: "High Fever" },
        { id: "65c4b...f34", name: "Priya Patel", time: "1 hour ago", condition: "Allergic Reaction" },
        { id: "65c4c...a56", name: "Amit Kumar", time: "2 hours ago", condition: "Routine Checkup" },
    ];

    return (
        <div className="p-6 md:p-10 min-h-screen bg-gray-50/50 space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                    <Stethoscope className="w-8 h-8 text-teal-600" />
                    Doctor Dashboard
                </h1>
                <p className="text-gray-500 mt-2">Patient Lookup & Emergency Records Access</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Patient Lookup Section */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center space-y-6">
                    <div className="text-center space-y-2">
                        <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mx-auto text-teal-600 mb-4">
                            <Search className="w-8 h-8" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">Find Patient Record</h2>
                        <p className="text-gray-500 text-sm">Enter Patient ID or scan their Health Card QR</p>
                    </div>

                    <form onSubmit={handleSearch} className="space-y-4">
                        <div>
                            <input
                                type="text"
                                placeholder="Enter Patient ID..."
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none text-lg text-gray-900 bg-white"
                                value={patientId}
                                onChange={(e) => setPatientId(e.target.value)}
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                        >
                            <Search className="w-5 h-5" />
                            Search Records
                        </button>
                    </form>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white text-gray-500">OR</span>
                        </div>
                    </div>

                    <button
                        className="w-full py-3 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                        onClick={() => alert("QR Scanner would open here. For demo, please enter the ID manually.")}
                    >
                        <Scan className="w-5 h-5" />
                        Scan QR Code
                    </button>
                </div>

                {/* Recent Patients */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-gray-500" />
                        Recent Scans
                    </h2>

                    <div className="space-y-4">
                        {recentPatients.map((patient, idx) => (
                            <div key={idx} className="flex items-center p-4 bg-gray-50 rounded-xl border border-gray-100 hover:bg-gray-100 transition-colors cursor-pointer">
                                <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-700 font-bold shrink-0">
                                    {patient.name.charAt(0)}
                                </div>
                                <div className="ml-4 flex-1">
                                    <h3 className="font-bold text-gray-900">{patient.name}</h3>
                                    <p className="text-xs text-gray-500">{patient.condition}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-xs text-gray-400 block">{patient.time}</span>
                                    <ChevronRight className="w-4 h-4 text-gray-400 ml-auto mt-1" />
                                </div>
                            </div>
                        ))}
                    </div>

                    <button className="w-full mt-6 py-2 text-sm text-teal-600 font-medium hover:underline">
                        View Full History
                    </button>
                </div>
            </div>
        </div>
    );
}
