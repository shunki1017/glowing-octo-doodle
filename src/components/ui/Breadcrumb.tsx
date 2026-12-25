import Link from "next/link";
import { ChevronRight } from "lucide-react";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
};

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="パンくずリスト" className="relative -mb-px bg-ink-950 px-5 pt-24 pb-px">
      <ol className="container-narrow flex flex-wrap items-center gap-1 text-xs text-white/60">
        <li>
          <Link href="/" className="transition-colors hover:text-steel-400">
            ホーム
          </Link>
        </li>
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1">
            <ChevronRight size={12} className="shrink-0" />
            {item.href ? (
              <Link href={item.href} className="transition-colors hover:text-steel-400">
                {item.label}
              </Link>
            ) : (
              <span className="text-white/60">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
