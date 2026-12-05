import type { Metadata } from "next";
import { BASE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Explore all tools — 123 Toolbox",
  description:
    "Browse every free 123 Toolbox tool on seven shelves: Khmer and text, documents, media and design, numbers, code and security, places, and fun. ឧបករណ៍ទាំងអស់តាមធ្នើ។",
  alternates: { canonical: `${BASE_URL}/explore` },
};

export default function ExploreLayout({ children }: { children: React.ReactNode }) {
  return children;
}
