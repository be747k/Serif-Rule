import type { Metadata } from "next";
import ProcessPageClient from "@/components/ProcessPageClient";

export const metadata: Metadata = {
  title: "Process | SERIF & RULE",
  description:
    "The four-stage design and engineering method behind every SERIF & RULE storefront, web app, and brand system.",
};

export default function ProcessPage() {
  return <ProcessPageClient />;
}
