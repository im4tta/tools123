import type { Metadata } from "next";
import { BASE_URL } from "@/lib/site";

// The shelf only shows what this browser saved, so it is kept out of search results.
export const metadata: Metadata = {
  title: "Your shelf — 123 Toolbox",
  description: "Your favorite, collected and recently used 123 Toolbox tools, saved in this browser.",
  alternates: { canonical: `${BASE_URL}/shelf` },
  robots: { index: false, follow: true },
};

export default function ShelfLayout({ children }: { children: React.ReactNode }) {
  return children;
}
