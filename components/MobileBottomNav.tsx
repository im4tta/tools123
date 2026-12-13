"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bookmark, Compass, House, UserRound } from "lucide-react";
import { Composer } from "@/components/Composer";
import { useLanguage } from "@/components/LanguageProvider";
import { OPEN_SEARCH_EVENT, OPEN_SETTINGS_EVENT } from "@/lib/app-events";
import { toolHref } from "@/lib/toolRoutes";

// Only pages without their own palette or settings sheet (about, changelog, …) fall back to these,
// so they load on demand.
const FallbackPalette = dynamic(() => import("@/components/CommandPalette").then((m) => m.CommandPalette), { ssr: false });
const FallbackSettings = dynamic(() => import("@/components/SettingsSheet").then((m) => m.SettingsSheet), { ssr: false });

/** Pages that get the composer as a launcher above the tabs. Home has its own live composer; tool pages have
 * search in their header and need the room for the tool. */
const LAUNCHER_PAGES = new Set(["/explore", "/shelf", "/about", "/changelog", "/acknowledgement", "/privacy"]);

function isEditable(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || Boolean(target.closest("input, textarea, select, [contenteditable='true']")));
}

/**
 * Phone-only bottom bar: the composer (on pages that have one) and four icon tabs (Home, Explore, Shelf, Me) with a
 * soft pill behind the current one. While the on-screen keyboard is likely open (an input has focus) the tabs slide
 * away, and `--kb` on <html> holds the keyboard's height so the composer stays just above it.
 */
export function MobileBottomNav() {
  const { text: t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [typing, setTyping] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const vv = window.visualViewport;
    // The tabs hide only while a field has focus AND the on-screen keyboard is up. iOS can keep focus in a field
    // after its keyboard closes; going by focus alone left the tabs hidden or untappable there.
    const update = () => {
      const kb = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;
      root.style.setProperty("--kb", `${Math.round(kb)}px`);
      const focused = isEditable(document.activeElement);
      setTyping(focused && (!vv || kb > 120));
    };
    // focusout fires before focus lands on the next element, so read the new focus a frame later.
    const onFocusChange = () => requestAnimationFrame(update);
    document.addEventListener("focusin", onFocusChange);
    document.addEventListener("focusout", onFocusChange);
    vv?.addEventListener("resize", update);
    vv?.addEventListener("scroll", update);
    return () => {
      document.removeEventListener("focusin", onFocusChange);
      document.removeEventListener("focusout", onFocusChange);
      vv?.removeEventListener("resize", update);
      vv?.removeEventListener("scroll", update);
      root.style.removeProperty("--kb");
    };
  }, []);

  // The floating composer tucks away while the reader scrolls down a page and returns on any scroll up,
  // so it never sits over the content being read.
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        if (Math.abs(y - last) < 8) return;
        if (y > last && y > 160) root.dataset.composerTucked = "1";
        else delete root.dataset.composerTucked;
        last = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
      delete root.dataset.composerTucked;
    };
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    if (typing) root.dataset.typing = "1";
    else delete root.dataset.typing;
  }, [typing]);

  function openSearch() {
    const claimed = !document.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT, { cancelable: true }));
    if (!claimed) setPaletteOpen(true);
  }

  function openSettings() {
    const claimed = !document.dispatchEvent(new CustomEvent(OPEN_SETTINGS_EVENT, { cancelable: true }));
    if (!claimed) setSettingsOpen(true);
  }

  const onExplore = pathname.startsWith("/explore");
  const onShelf = pathname.startsWith("/shelf");
  const tabs = [
    { href: "/", icon: House, label: t("Home", "ទំព័រដើម"), active: pathname === "/" },
    { href: "/explore", icon: Compass, label: t("Explore", "រុករក"), active: onExplore },
    { href: "/shelf", icon: Bookmark, label: t("Your shelf", "ធ្នើរបស់អ្នក"), active: onShelf },
  ];

  return (
    <>
      <div className="mobile-bottom-nav sm:hidden" data-typing={typing || undefined}>
        {LAUNCHER_PAGES.has(pathname) && <Composer mode="launcher" onOpen={openSearch} className="composer-launcher" />}
        <nav aria-label={t("Quick navigation", "ការរុករករហ័ស")} className="app-tabs">
          {tabs.map((tab) => (
            <Link key={tab.href} href={tab.href} aria-label={tab.label} title={tab.label} aria-current={tab.active ? "page" : undefined} className="app-tab">
              <tab.icon size={22} aria-hidden strokeWidth={tab.active ? 2.2 : 1.8} />
            </Link>
          ))}
          <button type="button" aria-label={t("Settings", "ការកំណត់")} title={t("Settings", "ការកំណត់")} aria-haspopup="dialog" onClick={openSettings} className="app-tab">
            <UserRound size={22} aria-hidden strokeWidth={1.8} />
          </button>
        </nav>
      </div>
      {paletteOpen && <FallbackPalette open={paletteOpen} onOpenChange={setPaletteOpen} onSelect={(id) => { setPaletteOpen(false); router.push(toolHref(id)); }} />}
      {settingsOpen && <FallbackSettings showTrigger={false} initialOpen onClosed={() => setSettingsOpen(false)} />}
    </>
  );
}
