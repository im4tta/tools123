"use client";

import { useEffect, useState } from "react";
import { ArrowDown } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { preferredScrollBehavior } from "@/lib/use-reduced-motion";

/**
 * Phones only (hidden from 640px by CSS): while a tool's first filled result panel (the shared
 * Output primitive, marked data-tool-output="filled") is below the screen, a "Result" pill above
 * the tab bar scrolls to it. Tools with their own result layouts are left alone.
 */
export function ResultDock({ rootId }: { rootId: string }) {
  const { text: t } = useLanguage();
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [below, setBelow] = useState(false);

  // Track which result panel to follow as the tool renders and its results fill in.
  useEffect(() => {
    const root = document.getElementById(rootId);
    if (!root) return;
    const find = () => setTarget(root.querySelector<HTMLElement>('[data-tool-output="filled"]'));
    find();
    const observer = new MutationObserver(find);
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-tool-output"] });
    return () => observer.disconnect();
  }, [rootId]);

  useEffect(() => {
    if (!target || typeof IntersectionObserver === "undefined") {
      setBelow(false); // eslint-disable-line react-hooks/set-state-in-effect
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setBelow(!entry.isIntersecting && entry.boundingClientRect.top > 0);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [target]);

  if (!target || !below) return null;
  return (
    <button
      type="button"
      className="result-dock"
      onClick={() => target.scrollIntoView({ behavior: preferredScrollBehavior(), block: "center" })}
    >
      {t("Result", "លទ្ធផល")} <ArrowDown size={14} aria-hidden />
    </button>
  );
}
