import type { Metadata } from "next";
import WorkPageClient from "@/components/WorkPageClient";

export const metadata: Metadata = {
  title: "Work & Process | SERIF & RULE",
  description:
    "Six builds across Shopify storefronts, B2B web apps, and brand systems, paired with the four-stage process behind every release.",
};

export default function WorkPage() {
  return <WorkPageClient />;
}
