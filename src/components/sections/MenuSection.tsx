import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DETAIL_PAGE_MAP, MENU_CATEGORIES } from "@/constants/menu";
import { PriceFinder } from "@/components/menu/PriceFinder";
import { formatPrice } from "@/lib/utils";

export function MenuSection() {
  const [hair, ...others] = MENU_CATEGORIES;

  return (
    <section className="bg-ink-950 px-5 py-24 text-white sm:px-8 md:py-36 lg:px-12">
      <div className="container-wide">
        <h2 className="text-4xl font-black leading-tight tracking-tight md:text-6xl">
          部位を選べば、
          <br />
          料金がわかる。
        </h2>
        <p className="mt-6 max-w-xl text-sm leading-7 text-white/70">{hair.description}</p>

        <div className="mt-14 md:mt-20">
          <PriceFinder />
        </div>
        <Link href={DETAIL_PAGE_MAP[hair.id]} className="btn-outline mt-12">
          光脱毛の詳細・料金を見る
          <ArrowRight size={16} />
        </Link>

        <h2 className="mt-28 text-2xl font-black tracking-tight md:mt-40 md:text-3xl">脱毛以外のメニュー</h2>
        <ul className="mt-8 border-t border-white/25">
          {others.map((category) => (
            <li key={category.id} className="border-b border-white/25">
              <Link
                href={DETAIL_PAGE_MAP[category.id]}
                className="group relative isolate grid gap-3 py-8 transition-[color,padding] duration-300 before:absolute before:inset-y-0 before:-inset-x-5 before:-z-10 before:origin-left before:scale-x-0 before:bg-white before:transition-transform before:duration-300 before:ease-out hover:text-ink-950 hover:before:scale-x-100 focus-visible:text-ink-950 focus-visible:before:scale-x-100 md:grid-cols-[1.5fr_1fr_auto] md:items-center md:gap-10"
              >
                <h3 className="text-2xl font-black tracking-tight md:text-4xl">{category.name}</h3>
                <p className="text-sm leading-7 opacity-75">{category.description}</p>
                <p className="numeral whitespace-nowrap text-2xl md:text-right">
                  {formatPrice(Math.min(...category.items.map((i) => i.price)))}
                  <span className="ml-1 text-sm tracking-normal">〜</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/menu" className="btn-primary mt-12">
          全メニューを見る
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
