"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Heart, Save, AlertCircle, Phone, User, Droplet, ShieldAlert } from "lucide-react";
import QRCode from "react-qr-code";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

interface EmergencyContact {
    name: string;
    relation: string;
    phone: string;
}

interface EmergencyProfile {
    blood_group: string;
    allergies: string[];
    medical_conditions: string[];
    current_medications: string[];
    organ_donor: boolean;
    emergency_contacts: EmergencyContact[];
    insurance_provider: string;
    insurance_policy_no: string;
}

export default function HealthCardPage() {
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);
    const [age, setAge] = useState<string>("");
    const [profile, setProfile] = useState<EmergencyProfile>({
        blood_group: "",
        allergies: [],
        medical_conditions: [],
        current_medications: [],
        organ_donor: false,
        emergency_contacts: [{ name: "", relation: "", phone: "" }],
        insurance_provider: "",
        insurance_policy_no: ""
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;

            // Fetch user profile to get ID
            const userRes = await axios.get(`${API_URL}/auth/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log("Current User Response:", userRes.data);

            // Handle both id and _id cases for robustness
            const id = userRes.data.id || userRes.data._id;
            if (id) {
                setUserId(id);
            } else {
                console.error("User ID missing in response");
                toast.error("Could not retrieve User ID for QR Code");
            }

            if (userRes.data.age) {
                setAge(userRes.data.age.toString());
            }

            // Fetch emergency profile
            const profileRes = await axios.get(`${API_URL}/health-card/profile`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (profileRes.data) {
                // Ensure arrays are initialized if null
                setProfile({
                    ...profileRes.data,
                    allergies: profileRes.data.allergies || [],
                    medical_conditions: profileRes.data.medical_conditions || [],
                    current_medications: profileRes.data.current_medications || [],
                    emergency_contacts: profileRes.data.emergency_contacts && profileRes.data.emergency_contacts.length > 0
                        ? profileRes.data.emergency_contacts
                        : [{ name: "", relation: "", phone: "" }]
                });
            }
        } catch (error) {
            console.error("Error fetching health card:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            const token = localStorage.getItem("token");

            // Save Health Card Profile
            await axios.put(`${API_URL}/health-card/profile`, profile, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Save User Age if changed
            if (age) {
                await axios.put(`${API_URL}/auth/me/update?age=${age}`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }

            toast.success("Health Card Updated Successfully!");
        } catch (error) {
            console.error("Error saving profile:", error);
            toast.error("Failed to save profile");
        }
    };

    const addContact = () => {
        setProfile({
            ...profile,
            emergency_contacts: [...profile.emergency_contacts, { name: "", relation: "", phone: "" }]
        });
    };

    const updateContact = (index: number, field: keyof EmergencyContact, value: string) => {
        const newContacts = [...profile.emergency_contacts];
        newContacts[index] = { ...newContacts[index], [field]: value };
        setProfile({ ...profile, emergency_contacts: newContacts });
    };

    const publicUrl = userId ? `${window.location.origin}/emergency/${userId}` : "";

    if (loading) return <div className="p-10 text-center">Loading Health Card...</div>;

    return (
        <div className="p-6 md:p-10 min-h-screen bg-gray-50/50 space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                    <Heart className="w-8 h-8 text-red-600" />
                    Smart Health Card
                </h1>
                <p className="text-gray-500 mt-2">Manage your critical emergency information. This data will be accessible via QR code in emergencies.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Edit Form */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-6">
                        <h2 className="text-xl font-semibold flex items-center gap-2 border-b pb-3">
                            <User className="w-5 h-5 text-teal-600" />
                            Personal Definitions
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                                <input
                                    type="number"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 outline-none text-gray-900 bg-white"
                                    placeholder="Enter your age"
                                    value={age}
                                    onChange={(e) => setAge(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
                                <div className="relative">
                                    <Droplet className="absolute left-3 top-2.5 w-4 h-4 text-red-500" />
                                    <select
                                        className="w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 transition-shadow outline-none text-gray-900 bg-white"
                                        value={profile.blood_group || ""}
                                        onChange={(e) => setProfile({ ...profile, blood_group: e.target.value })}
                                    >
                                        <option value="">Select Blood Group</option>
                                        <option value="A+">A+</option>
                                        <option value="A-">A-</option>
                                        <option value="B+">B+</option>
                                        <option value="B-">B-</option>
                                        <option value="AB+">AB+</option>
                                        <option value="AB-">AB-</option>
                                        <option value="O+">O+</option>
                                        <option value="O-">O-</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 mt-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
                                        checked={profile.organ_donor}
                                        onChange={(e) => setProfile({ ...profile, organ_donor: e.target.checked })}
                                    />
                                    <span className="text-gray-700 font-medium">I am an Organ Donor</span>
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Allergies (comma separated)</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 outline-none text-gray-900 bg-white"
                                placeholder="e.g., Peanuts, Penicillin"
                                value={profile.allergies.join(", ")}
                                onChange={(e) => setProfile({ ...profile, allergies: e.target.value.split(",").map(val => val.trim()) })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Medical Conditions (comma separated)</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 outline-none text-gray-900 bg-white"
                                placeholder="e.g., Diabetes Type 2, Hypertension"
                                value={profile.medical_conditions.join(", ")}
                                onChange={(e) => setProfile({ ...profile, medical_conditions: e.target.value.split(",").map(val => val.trim()) })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Current Medications</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 outline-none text-gray-900 bg-white"
                                placeholder="e.g., Metformin 500mg"
                                value={profile.current_medications.join(", ")}
                                onChange={(e) => setProfile({ ...profile, current_medications: e.target.value.split(",").map(val => val.trim()) })}
                            />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-6">
                        <h2 className="text-xl font-semibold flex items-center gap-2 border-b pb-3">
                            <Phone className="w-5 h-5 text-teal-600" />
                            Emergency Contacts
                        </h2>

                        {profile.emergency_contacts.map((contact, idx) => (
                            <div key={idx} className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-lg">
                                <input
                                    type="text" placeholder="Name" className="p-2 border rounded w-full text-gray-900 bg-white"
                                    value={contact.name}
                                    onChange={(e) => updateContact(idx, "name", e.target.value)}
                                />
                                <input
                                    type="text" placeholder="Relation (e.g. Spouse)" className="p-2 border rounded w-full text-gray-900 bg-white"
                                    value={contact.relation}
                                    onChange={(e) => updateContact(idx, "relation", e.target.value)}
                                />
                                <input
                                    type="text" placeholder="Phone Number" className="p-2 border rounded w-full text-gray-900 bg-white"
                                    value={contact.phone}
                                    onChange={(e) => updateContact(idx, "phone", e.target.value)}
                                />
                            </div>
                        ))}
                        <button onClick={addContact} className="text-sm text-teal-600 font-medium hover:underline">+ Add Another Contact</button>
                    </div>

                    <button
                        onClick={handleSave}
                        className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                        <Save className="w-5 h-5" />
                        Save Health Card
                    </button>
                </div>

                {/* Right Column: QR Code Preview */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-lg text-center">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">Your Emergency QR</h3>

                        <div className="bg-white p-4 border-2 border-dashed border-gray-300 rounded-lg inline-block mb-4">
                            {userId ? (
                                <QRCode value={publicUrl} size={180} />
                            ) : (
                                <div className="h-40 w-40 bg-gray-100 flex items-center justify-center text-gray-400 text-xs">QR Loading...</div>
                            )}
                        </div>

                        {userId && (
                            <div className="mb-4 p-2 bg-gray-50 rounded border border-gray-200">
                                <p className="text-xs text-gray-500 uppercase font-bold mb-1">Patient ID</p>
                                <code className="text-sm font-mono text-gray-900 break-all select-all">{userId}</code>
                            </div>
                        )}

                        <p className="text-sm text-gray-500 mb-4">
                            Scan this code to instantly view your emergency medical profile.
                        </p>

                        <a
                            href={publicUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-teal-600 text-sm font-medium hover:underline flex items-center justify-center gap-1"
                        >
                            <ShieldAlert className="w-4 h-4" />
                            Test Emergency Link
                        </a>
                    </div>

                    <div className="bg-orange-50 p-5 rounded-xl border border-orange-100 text-orange-800 text-sm">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                            <div>
                                <h4 className="font-bold mb-1">Privacy Notice</h4>
                                <p>The generated link is public. Anyone with the link or QR code can view your specified emergency data. Medical history is NOT shared unless explicitly added here.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
