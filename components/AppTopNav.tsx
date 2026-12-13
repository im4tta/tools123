"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SettingsSheet } from "@/components/SettingsSheet";
import { OPEN_SEARCH_EVENT } from "@/lib/app-events";

/** The three browsing destinations; Ask (search) and Me (settings) sit beside them. */
export const APP_DESTINATIONS = [
  { href: "/", en: "Home", km: "ទំព័រដើម" },
  { href: "/explore", en: "Explore", km: "រុករក" },
  { href: "/shelf", en: "Shelf", km: "ធ្នើរបស់ខ្ញុំ" },
] as const;

/**
 * Sticky top bar shared by Home, Explore and Shelf: brand, destinations (desktop; phones use the
 * bottom tab bar), the Ask button that opens the page's command palette, and display controls.
 */
export function AppTopNav() {
  const { text: t } = useLanguage();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function openAsk() {
    document.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT, { cancelable: true }));
  }

  return (
    <header className="sticky-nav app-top-nav" data-scrolled={scrolled}>
      <div className="app-top-nav-inner mx-auto flex max-w-[77rem] items-center gap-2 px-5 py-2 sm:gap-5 sm:px-10">
        <Link href="/" aria-label={t("123 Toolbox home", "ទំព័រដើម ១២៣ Toolbox")} className="app-brand shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- a 72px static mark; next/image adds nothing here */}
          <img src="/brand/mark-72.png" alt="" width={28} height={28} className="app-brand-mark" />
          <span className="app-brand-word hidden font-display text-[0.95rem] font-bold sm:inline">123 Toolbox</span>
        </Link>
        <nav aria-label={t("Main", "ម៉ឺនុយមេ")} className="hidden items-center gap-1 sm:flex">
          {APP_DESTINATIONS.map((item) => {
            const current = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} aria-current={current ? "page" : undefined} className="app-nav-link">
                {t(item.en, item.km)}
              </Link>
            );
          })}
        </nav>
        <span className="flex-1" />
        <button type="button" onClick={openAsk} className="app-ask-button" aria-label={t("Ask or search tools", "សួរ ឬស្វែងរកឧបករណ៍")}>
          <Search size={15} aria-hidden />
          <span className="hidden md:inline">{t("Ask or search", "សួរ ឬស្វែងរក")}</span>
          <kbd className="hidden rounded border border-[var(--ground-line)] px-1 text-[10px] md:inline">⌘K</kbd>
        </button>
        <div className="flex shrink-0 items-center gap-1.5">
          <LanguageToggle />
          <ThemeToggle />
          <SettingsSheet />
        </div>
      </div>
    </header>
  );
}
