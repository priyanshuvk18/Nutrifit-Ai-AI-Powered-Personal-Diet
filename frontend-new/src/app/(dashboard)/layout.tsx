import React from "react";
import Sidebar3D from "@/components/layout/Sidebar3D";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <Sidebar3D />
            <div className="lg:ml-64 ml-20 relative z-10 min-h-screen">
                {children}
            </div>
        </>
    );
}
