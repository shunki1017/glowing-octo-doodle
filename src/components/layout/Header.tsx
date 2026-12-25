"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Menu, Phone } from "lucide-react";
import { NAV_LINKS } from "@/constants/navigation";
import { SITE_CONFIG } from "@/constants/siteConfig";
import { MobileMenu } from "./MobileMenu";
import { cn } from "@/lib/utils";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 z-50 w-full transition-all duration-500",
          isScrolled
            ? "bg-ink-950/95 backdrop-blur-md"
            : "bg-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-[86rem] items-center justify-between px-5 sm:px-8 lg:px-12">
          {/* ロゴ */}
          <Link href="/" className="flex items-center">
            <Image
              src="/images/logo.png"
              alt={SITE_CONFIG.name}
              width={44}
              height={44}
              className="rounded object-contain"
            />
          </Link>

          {/* デスクトップナビ */}
          <nav className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-display text-[13px] font-semibold tracking-wide text-white/80 transition-colors hover:text-steel-400"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* 電話番号 & モバイルメニュー */}
          <div className="flex items-center gap-4">
            <a
              href={SITE_CONFIG.telHref}
              className="hidden items-center gap-2 text-sm text-white/80 transition-colors hover:text-steel-400 lg:flex"
            >
              <Phone size={14} />
              <span className="tracking-wider">{SITE_CONFIG.tel}</span>
            </a>
            <button
              className="text-white/80 transition-colors hover:text-steel-400 md:hidden"
              onClick={() => setIsMobileOpen(true)}
              aria-label="メニューを開く"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu isOpen={isMobileOpen} onClose={() => setIsMobileOpen(false)} />
    </>
  );
}
