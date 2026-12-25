import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CAMPAIGNS } from "@/constants/features";

export function CampaignSection() {
  const [first, ...others] = CAMPAIGNS;

  return (
    <section className="bg-white px-5 py-24 sm:px-8 md:py-36 lg:px-12">
      <div className="container-wide">
        <h2 className="text-4xl font-black leading-tight tracking-tight text-ink-950 md:text-6xl">
          はじめの3回が、
          <br />
          いちばん安い。
        </h2>
        <p className="mt-6 text-sm leading-7 text-ink-500">
          {first.title}。{first.note}
        </p>

        {/* 割引率をそのまま面の高さにする */}
        <ol className="mt-12 grid grid-cols-3 items-end gap-1 md:mt-16 md:gap-2">
          {first.items.map((item) => {
            const rate = parseInt(item.discount, 10);
            return (
              <li
                key={item.label}
                className="flex flex-col justify-between bg-ink-950 p-3 text-white md:p-6"
                style={{ height: `calc(${rate} * clamp(3.4px, 0.62vw, 7px))` }}
              >
                <span className="text-xs font-bold md:text-base">{item.label}</span>
                <span className="numeral text-[clamp(2.1rem,9.5vw,8.5rem)] leading-[0.85]">
                  {rate}
                  <span className="text-[0.24em] tracking-normal md:text-[0.32em]">%OFF</span>
                </span>
              </li>
            );
          })}
        </ol>

        <div className="mt-16 grid gap-x-10 gap-y-12 md:mt-24 md:grid-cols-3">
          {others.map((campaign) => (
            <div key={campaign.id} className="border-t-2 border-ink-950 pt-5">
              <h3 className="text-xl font-black text-ink-950">{campaign.title}</h3>
              <p className="mt-1 text-sm text-ink-500">{campaign.description}</p>
              <dl className="mt-5 space-y-2">
                {campaign.items.map((item) => (
                  <div key={item.label} className="flex items-baseline justify-between gap-4 text-sm">
                    <dt className="text-ink-500">{item.label}</dt>
                    <dd className="text-lg font-black text-ink-950">{item.discount}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        <Link href="/campaign" className="btn-primary mt-14">
          キャンペーン詳細
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
