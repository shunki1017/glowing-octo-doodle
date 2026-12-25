import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold tracking-widest transition-all duration-300",
        {
          primary: "bg-gradient-steel text-ink-950 hover:opacity-90 hover:shadow-lg hover:shadow-steel-400/20",
          outline: "border border-steel-400 text-steel-400 hover:bg-steel-400 hover:text-ink-950",
          ghost: "text-white/70 hover:text-steel-400",
        }[variant],
        {
          sm: "px-5 py-2.5 text-xs",
          md: "px-8 py-4 text-sm",
          lg: "px-10 py-5 text-base",
        }[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
