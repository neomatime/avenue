import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Explorer } from "@/features/opportunity-discovery/explorer";
import { openOpportunities } from "@/lib/mock-services/opportunities";

export const metadata: Metadata = { title: "All Opportunities" };

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Opportunities" title="All Opportunities" text="Explore current roles at HIMARK and find an opportunity that aligns with your skills, experience, and ambitions." image="/images/hero-all.webp" />
      <Explorer items={openOpportunities()} />
    </>
  );
}
