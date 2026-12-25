import type { Metadata } from "next";
import { AccessSection } from "@/components/sections/AccessSection";
import { AnimatedSection } from "@/components/ui/AnimatedSection";
import { CTASection } from "@/components/sections/CTASection";

export const metadata: Metadata = {
  title: "アクセス・営業時間 | 郡山市 菜根のメンズ美容サロン",
  description:
    "美men（びめん）のアクセス情報。福島県郡山市菜根５丁目18-18 ダイユービル103。駐車場2台完備（店舗裏）。営業時間12:00〜22:00（最終受付21:00）。電話：024-983-3533。",
  keywords: [
    "美men アクセス", "郡山市 菜根 美容サロン", "郡山市 メンズサロン 場所",
    "駐車場あり 郡山 サロン",
  ],
  alternates: {
    canonical: "https://bimen-salon.vercel.app/access",
  },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "ホーム", item: "https://bimen-salon.vercel.app" },
    { "@type": "ListItem", position: 2, name: "アクセス・営業時間", item: "https://bimen-salon.vercel.app/access" },
  ],
};

export default function AccessPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {/* ページヒーロー */}
      <section className="bg-gradient-brand bg-no-repeat px-5 pt-32 pb-16 text-center">
        <AnimatedSection>
          <h1 className="text-3xl sm:text-4xl font-black leading-tight tracking-tight text-white md:text-6xl">
            アクセス
          </h1>
        </AnimatedSection>
      </section>

      <AccessSection />
      <CTASection />
    </>
  );
}
