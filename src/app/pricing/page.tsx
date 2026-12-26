import type { Metadata } from "next";
import PricingPageClient from "@/components/PricingPageClient";

export const metadata: Metadata = {
  title: "Pricing | SERIF & RULE",
  description:
    "Transparent starting pricing for fixed-scope brand and storefront builds or ongoing monthly design and engineering partnerships.",
};

export default function PricingPage() {
  return <PricingPageClient />;
}
