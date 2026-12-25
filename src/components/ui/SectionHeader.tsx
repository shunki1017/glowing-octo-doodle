import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  en: string;
  ja: string;
  description?: string;
  center?: boolean;
  light?: boolean;
  className?: string;
}

export function SectionHeader({ en, ja, description, center = false, light = false, className }: SectionHeaderProps) {
  return (
    <div className={cn(center && "text-center", className)}>
      <h2
        className={cn(
          "text-3xl font-black leading-tight tracking-tight md:text-5xl",
          light ? "text-white" : "text-ink-950"
        )}
      >
        {ja}
      </h2>
      <p className={cn("mt-2 font-display text-sm font-medium", light ? "text-white/60" : "text-ink-400")}>{en}</p>
      {description && (
        <p className={cn("mt-4 text-sm leading-7", light ? "text-white/70" : "text-ink-600")}>{description}</p>
      )}
    </div>
  );
}
