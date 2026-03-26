"use client";

import React from "react";
import MedicalReportUploader from "@/components/dashboard/MedicalReportUploader";

export default function ReportsPage() {
    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold font-poppins mb-2">Medical Reports</h1>
                <p className="text-text-secondary">Upload your blood test or checkup reports for AI analysis.</p>
            </header>

            <MedicalReportUploader />
        </div>
    );
}
