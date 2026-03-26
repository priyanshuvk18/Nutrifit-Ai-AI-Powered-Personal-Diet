import * as React from "react"
import { cn } from "@/lib/utils"

const Button = React.forwardRef<
    HTMLButtonElement,
    React.ButtonHTMLAttributes<HTMLButtonElement> & {
        variant?: "primary" | "secondary" | "outline" | "ghost"
        size?: "sm" | "md" | "lg"
    }
>(({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants = {
        primary: "bg-accent-teal text-white hover:bg-accent-teal/90 shadow-[0_0_20px_rgba(20,184,166,0.4)]",
        secondary: "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20 hover:bg-accent-cyan/20",
        outline: "bg-transparent border border-white/20 text-white hover:bg-white/10",
        ghost: "bg-transparent text-white/70 hover:text-white hover:bg-white/5",
    }

    const sizes = {
        sm: "px-3 py-1.5 text-xs",
        md: "px-4 py-2 text-sm",
        lg: "px-6 py-3 text-base",
    }

    return (
        <button
            className={cn(
                "inline-flex items-center justify-center rounded-md font-medium transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
                variants[variant],
                sizes[size],
                className
            )}
            ref={ref}
            {...props}
        />
    )
})
Button.displayName = "Button"

export { Button }
