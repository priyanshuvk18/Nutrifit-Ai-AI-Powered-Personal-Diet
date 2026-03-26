"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Utensils,
    Calculator,
    MessageSquare,
    User,
    LogOut,
    FileText
} from "lucide-react";

const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Diet Plans", href: "/plans", icon: FileText },
    { name: "Food Tracker", href: "/food-tracker", icon: Utensils },
    { name: "Calculators", href: "/calculators", icon: Calculator },
    { name: "AI Assistant", href: "/chatbot", icon: MessageSquare },
    { name: "Profile", href: "/profile", icon: User },
];

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        router.push("/login");
    };

    if (!mounted) {
        return (
            <nav className="sticky top-0 z-50 w-full bg-bg-primary/80 backdrop-blur-xl border-b border-white/10 shadow-lg h-16">
                <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-accent-teal rounded-lg flex items-center justify-center text-sm">🥗</div>
                        <span className="font-poppins font-bold text-xl tracking-tight hidden md:block">NutriFit AI</span>
                    </div>
                </div>
            </nav>
        );
    }

    return (
        <nav className="sticky top-0 z-50 w-full bg-bg-primary/80 backdrop-blur-xl border-b border-white/10 shadow-lg">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/dashboard" className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-accent-teal rounded-lg flex items-center justify-center text-sm shadow-glow">
                        🥗
                    </div>
                    <span className="font-poppins font-bold text-xl tracking-tight hidden md:block">
                        NutriFit <span className="text-accent-cyan">AI</span>
                    </span>
                </Link>

                <div className="hidden md:flex items-center gap-1">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "px-4 py-2 rounded-md text-sm font-medium transition-all relative group",
                                pathname === item.href
                                    ? "text-accent-cyan"
                                    : "text-text-secondary hover:text-white"
                            )}
                        >
                            <div className="flex items-center gap-2">
                                <item.icon size={18} />
                                {item.name}
                            </div>
                            {pathname === item.href && (
                                <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-accent-cyan shadow-[0_0_10px_rgba(0,212,255,0.5)]" />
                            )}
                        </Link>
                    ))}
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="sm" onClick={handleLogout} className="text-text-muted hover:text-white">
                        <LogOut size={18} />
                    </Button>
                </div>
            </div>
        </nav>
    );
}

// Minimal Button for the Navbar since it's used inside
function Button({ className, variant, size, ...props }: any) {
    const variants = {
        ghost: "hover:bg-white/5",
    }
    return (
        <button
            className={cn("p-2 rounded-md transition-colors", variants[variant as keyof typeof variants], className)}
            {...props}
        />
    )
}
