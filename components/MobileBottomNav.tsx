"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Compass, Search, UserRound } from "lucide-react";
import { Bookmark, Home } from "jiggicons-react";
import { MotionIcon } from "@/components/ui/MotionIcon";
import { useLanguage } from "@/components/LanguageProvider";
import { OPEN_SEARCH_EVENT, OPEN_SETTINGS_EVENT } from "@/lib/app-events";
import { toolHref } from "@/lib/toolRoutes";

// Only pages without their own palette or settings sheet (about, changelog, …) fall back to these,
// so they load on demand.
const FallbackPalette = dynamic(() => import("@/components/CommandPalette").then((m) => m.CommandPalette), { ssr: false });
const FallbackSettings = dynamic(() => import("@/components/SettingsSheet").then((m) => m.SettingsSheet), { ssr: false });

function isEditable(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || Boolean(target.closest("input, textarea, select, [contenteditable='true']")));
}

/**
 * Phone-only tab bar: Home, Explore, Ask (raised, opens the command palette), Shelf and Me
 * (settings). It hides while the on-screen keyboard is likely open (an input has focus) so it
 * never covers what the user is typing.
 */
export function MobileBottomNav() {
  const { mode, text: t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [typing, setTyping] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Short tab labels: a bilingual "Home / ទំព័រដើម" does not fit five tabs on a phone.
  const short = (en: string, km: string) => (mode === "km" || mode === "bi" ? km : en);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => setTyping(isEditable(e.target));
    const onFocusOut = () => setTyping(false);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  function openSearch() {
    const claimed = !document.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT, { cancelable: true }));
    if (!claimed) setPaletteOpen(true);
  }

  function openSettings() {
    const claimed = !document.dispatchEvent(new CustomEvent(OPEN_SETTINGS_EVENT, { cancelable: true }));
    if (!claimed) setSettingsOpen(true);
  }

  const tabClass = (active: boolean) =>
    `flex min-h-[3.25rem] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] leading-none transition ${active ? "font-semibold text-[var(--gold-text)]" : "text-[var(--ink-dim)] active:text-[var(--ink)]"}`;
  const onExplore = pathname.startsWith("/explore");
  const onShelf = pathname.startsWith("/shelf");

  return (
    <>
      <nav
        aria-label={t("Quick navigation", "ការរុករករហ័ស")}
        className={`mobile-bottom-nav fixed inset-x-0 bottom-0 z-[46] border-t border-[var(--ground-line)] bg-[color:color-mix(in_srgb,var(--ground)_97%,transparent)] transition-transform duration-200 sm:hidden ${typing ? "translate-y-full" : ""}`}
      >
        <div className="flex items-stretch">
          <Link href="/" aria-label={t("Home", "ទំព័រដើម")} aria-current={pathname === "/" ? "page" : undefined} className={tabClass(pathname === "/")}>
            <MotionIcon icon={Home} size={20} />{short("Home", "ដើម")}
          </Link>
          <Link href="/explore" aria-label={t("Explore", "រុករក")} aria-current={onExplore ? "page" : undefined} className={tabClass(onExplore)}>
            <Compass size={20} aria-hidden="true" />{short("Explore", "រុករក")}
          </Link>
          <button type="button" aria-label={t("Ask or search tools", "សួរ ឬស្វែងរកឧបករណ៍")} onClick={openSearch} className={tabClass(false)}>
            <span className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--gold)] text-[var(--on-gold)] shadow-[var(--shadow-elev)] ring-4 ring-[var(--ground)]">
              <Search size={20} aria-hidden="true" />
            </span>
            {short("Ask", "សួរ")}
          </button>
          <Link href="/shelf" aria-label={t("Your shelf", "ធ្នើរបស់អ្នក")} aria-current={onShelf ? "page" : undefined} className={tabClass(onShelf)}>
            <MotionIcon icon={Bookmark} size={20} />{short("Shelf", "ធ្នើ")}
          </Link>
          <button type="button" aria-label={t("Settings", "ការកំណត់")} aria-haspopup="dialog" onClick={openSettings} className={tabClass(false)}>
            <UserRound size={20} aria-hidden="true" />{short("Me", "ខ្ញុំ")}
          </button>
        </div>
      </nav>
      {paletteOpen && <FallbackPalette open={paletteOpen} onOpenChange={setPaletteOpen} onSelect={(id) => { setPaletteOpen(false); router.push(toolHref(id)); }} />}
      {settingsOpen && <FallbackSettings showTrigger={false} initialOpen onClosed={() => setSettingsOpen(false)} />}
    </>
  );
}
