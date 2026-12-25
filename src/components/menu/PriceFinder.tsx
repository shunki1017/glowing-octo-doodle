"use client";

import { useEffect, useRef, useState } from "react";
import { MENU_CATEGORIES } from "@/constants/menu";
import { calcDiscountedPrice, cn, formatPrice } from "@/lib/utils";

const HAIR = MENU_CATEGORIES.find((c) => c.id === "hair-removal")!;
const PART_IDS = ["a", "b", "c", "d", "e", "v", "i", "o"].map((k) => `removal-${k}`);
const PARTS = HAIR.items
  .filter((item) => PART_IDS.includes(item.id))
  .flatMap((item) => item.parts.map((name) => ({ name, group: item.name, price: item.price })));
const VISITS = [
  ...(HAIR.newClientDiscount ?? []).map((d) => ({ label: `${d.session}回目`, rate: d.discountRate })),
  { label: "通常", rate: 0 },
];

/** 数字を短く回して次の値へ送る */
function useRolling(value: number) {
  const [shown, setShown] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    const from = current.current;
    if (from === value) return;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
      current.current = Math.round(from + (value - from) * (1 - (1 - t) ** 4));
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return shown;
}

export function PriceFinder() {
  const [part, setPart] = useState(() => Math.max(0, PARTS.findIndex((p) => p.name === "鼻下")));
  const [visit, setVisit] = useState(0);
  const { name, group, price } = PARTS[part];
  const { label, rate } = VISITS[visit];
  const total = calcDiscountedPrice(price, rate);
  const shown = useRolling(total);

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      <div role="group" aria-label="部位を選ぶ" className="flex flex-wrap content-start gap-x-5 gap-y-1 md:gap-x-7">
        {PARTS.map((p, i) => (
          <button
            key={p.name}
            type="button"
            aria-pressed={i === part}
            onClick={() => setPart(i)}
            className={cn(
              "py-1.5 text-2xl font-black tracking-tight transition-colors duration-200 md:text-4xl",
              i === part ? "text-white" : "text-ink-400 hover:text-ink-200"
            )}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="lg:sticky lg:top-28 lg:self-start">
        <div role="group" aria-label="ご来店回数" className="grid grid-cols-4 border border-white/25">
          {VISITS.map((v, i) => (
            <button
              key={v.label}
              type="button"
              aria-pressed={i === visit}
              onClick={() => setVisit(i)}
              className={cn(
                "py-3 text-sm font-bold transition-colors duration-200",
                i === visit ? "bg-white text-ink-950" : "text-white/70 hover:text-white"
              )}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div aria-live="polite" aria-atomic className="sr-only">
          {`${name} ${label} ${formatPrice(total)}`}
        </div>
        <div aria-hidden>
          <p className="mt-8 font-bold text-white">
            {name}
            <span className="ml-3 text-sm font-medium text-white/60">{group}</span>
          </p>
          <p className="numeral mt-1 whitespace-nowrap text-[clamp(3.5rem,9vw,7.5rem)] leading-none text-white">
            {shown.toLocaleString("ja-JP")}
            <span className="ml-2 text-2xl font-black tracking-normal md:text-3xl">円</span>
          </p>
          <p className="mt-4 text-sm text-white/70">
            {rate > 0 ? `通常 ${formatPrice(price)} から ${rate}% OFF（新規の方）` : "1回ごとのお支払い"}
          </p>
        </div>
      </div>
    </div>
  );
}
