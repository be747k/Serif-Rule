import type { Metadata } from "next";
import WorkPageClient from "@/components/WorkPageClient";

export const metadata: Metadata = {
  title: "Work | SERIF & RULE",
  description:
    "Selected Shopify storefronts, B2B web apps, and brand systems built by SERIF & RULE.",
};

export default function WorkPage() {
  return <WorkPageClient />;
}
