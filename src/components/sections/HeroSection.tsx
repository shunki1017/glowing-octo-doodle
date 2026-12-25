import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LightGlyph } from "@/components/hero/LightGlyph";

export function HeroSection() {
  return (
    <section data-hero className="relative h-[230vh] bg-ink-950 motion-reduce:h-screen">
      <div className="sticky top-0 h-screen overflow-hidden supports-[height:100svh]:h-[100svh]">
        <LightGlyph />

        <div className="hero-copy pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-10 sm:px-8 md:pb-16 lg:px-12">
          <div className="container-wide">
            <h1 className="text-white">
              <span className="block text-[clamp(2.1rem,5.4vw,5rem)] font-black leading-[1.15] tracking-tight">
                男性のための、
                <br />
                上質な美を。
              </span>
              <span className="mt-5 block text-sm font-medium text-white/75 md:text-base">
                郡山市のメンズ脱毛・美容サロン 美men
              </span>
            </h1>
            <div className="pointer-events-auto mt-7 flex w-fit flex-wrap gap-3">
              <Link href="/contact" className="btn-primary">
                無料カウンセリング予約
                <ArrowRight size={16} />
              </Link>
              <Link href="/menu" className="btn-outline">
                メニューを見る
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
