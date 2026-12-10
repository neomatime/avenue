import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { SavedList } from "@/features/saved-opportunities/saved-list";

export const metadata: Metadata = { title: "Saved Opportunities" };

export default function Page() {
  return (
    <>
      <PageHero crumbs={[{ label: "Explore Opportunities", href: "/opportunities" }, { label: "Saved Opportunities" }]} title="Saved Opportunities" text="Keep track of roles you’re interested in and come back to them anytime." image="/images/hero-saved.webp" />
      <div className="container-page py-8">
        <SavedList />
      </div>
    </>
  );
}
