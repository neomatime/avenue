/** MOCK. Replace with the published-vacancy read API (tenant-scoped). */
import { DEMO_TODAY, opportunities } from "@/lib/mock-data/opportunities";
import type { Opportunity } from "@/lib/mock-data/types";

export const openOpportunities = () => opportunities.filter((o) => !o.closed);
export const featuredOpportunities = () => openOpportunities().filter((o) => o.featured);
export const recentOpportunities = () =>
  openOpportunities().filter((o) => Date.parse(DEMO_TODAY) - Date.parse(o.postedAt) <= 7 * 86_400_000);
export const getOpportunity = (slug: string) => opportunities.find((o) => o.slug === slug);

export const relatedOpportunities = (opportunity: Opportunity, count = 3) => {
  const word = opportunity.title.split(" ")[0]!;
  return openOpportunities()
    .filter((o) => o.categorySlug === opportunity.categorySlug && o.slug !== opportunity.slug)
    .sort((a, b) => Number(b.title.includes(word)) - Number(a.title.includes(word)))
    .slice(0, count);
};
