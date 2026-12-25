import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "gold" | "navy" | "outline";
  className?: string;
}

export function Badge({ children, variant = "gold", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-block px-2.5 py-0.5 text-[10px] font-semibold tracking-wide",
        {
          gold: "bg-white text-ink-950 ring-1 ring-inset ring-ink-950",
          navy: "bg-ink-800 text-white/80",
          outline: "border border-steel-500 text-steel-500",
        }[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
