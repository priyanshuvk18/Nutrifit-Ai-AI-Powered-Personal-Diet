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
        primary: "bg-gradient-to-r from-accent-cyan to-accent-teal text-bg-dark font-semibold hover:brightness-110 shadow-glow-teal",
        secondary: "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/25 hover:bg-accent-cyan/20",
        outline: "bg-transparent border border-white/15 text-text-primary hover:bg-white/10 hover:border-white/25",
        ghost: "bg-transparent text-text-secondary hover:text-white hover:bg-white/5",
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
