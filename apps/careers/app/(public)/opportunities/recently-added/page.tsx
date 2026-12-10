import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Explorer } from "@/features/opportunity-discovery/explorer";
import { recentOpportunities } from "@/lib/mock-services/opportunities";

export const metadata: Metadata = { title: "Recently Added" };

export default function Page() {
  return (
    <>
      <PageHero crumbs={[{ label: "Explore Opportunities", href: "/opportunities" }, { label: "Recently Added" }]} title="Recently Added" text="Be the first to explore our latest opportunities. New roles are added regularly across our teams and business areas." image="/images/hero-recent.webp" />
      <Explorer items={recentOpportunities()} layout="recent" noun="recently added opportunities" searchLabel="Search opportunities" />
    </>
  );
}
