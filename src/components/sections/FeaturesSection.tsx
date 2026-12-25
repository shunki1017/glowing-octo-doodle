"use client";

import { useEffect, useRef, useState } from "react";
import { FEATURES } from "@/constants/features";
import { cn } from "@/lib/utils";

/** 画面の中央に来た理由だけが、光が当たったように黒く浮かぶ */
export function FeaturesSection() {
  const listRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const rows = Array.from(listRef.current?.children ?? []);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(rows.indexOf(e.target));
      },
      { rootMargin: "-49% 0px -49% 0px" }
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);

  return (
    <section className="relative -mt-[35vh] bg-[linear-gradient(transparent_35vh,#fff_35vh)] px-5 pb-24 pt-[18vh] motion-reduce:mt-0 motion-reduce:bg-white sm:px-8 md:pb-40 lg:px-12">
      <div className="container-wide">
        <h2 className="text-base font-bold text-ink-900 md:text-lg">美menが選ばれる理由</h2>
        <ul ref={listRef} className="mt-8 md:mt-12">
          {FEATURES.map((feature, i) => (
            <li
              key={feature.id}
              className={cn(
                "grid gap-3 py-6 transition-colors duration-500 md:grid-cols-[1.7fr_1fr] md:items-center md:gap-12 md:py-7",
                i === active ? "text-ink-950" : "text-ink-300"
              )}
            >
              <p className="text-[clamp(2.75rem,8.4vw,7.75rem)] font-black leading-[1.05] tracking-[-0.04em]">
                {feature.headline}
              </p>
              <div>
                <h3 className="font-bold text-ink-950">{feature.title}</h3>
                <p className="mt-2 max-w-md text-sm leading-7 text-ink-500">{feature.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
