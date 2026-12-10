"use client";

import { EmptyState, Input, Skeleton, buttonClass } from "@avenue/ui";
import { Bookmark, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { useHydrated, useSaved } from "@/features/demo-state";
import { getOpportunity } from "@/lib/mock-services/opportunities";

export function SavedList() {
  const { saved } = useSaved();
  const hydrated = useHydrated();
  const [term, setTerm] = useState("");
  const all = Object.entries(saved)
    .map(([slug, savedOn]) => ({ opportunity: getOpportunity(slug), savedOn }))
    .filter((e) => e.opportunity && !e.opportunity.closed)
    .sort((a, b) => b.savedOn.localeCompare(a.savedOn));
  const shown = all.filter((e) => e.opportunity!.title.toLowerCase().includes(term.trim().toLowerCase()));

  if (!hydrated) return <Skeleton className="h-96" />;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 role="status" className="text-2xl">
          {all.length} Saved {all.length === 1 ? "Opportunity" : "Opportunities"}
        </h2>
        {all.length > 0 && <Input type="search" name="saved-search" label="Search saved opportunities" hideLabel placeholder="Search saved opportunities" icon={<Search />} value={term} onChange={(e) => setTerm(e.target.value)} className="w-full sm:w-80" />}
      </div>
      {all.length === 0 ? (
        <EmptyState icon={<Bookmark aria-hidden="true" />} title="Nothing saved yet">
          Save roles you’re interested in, compare them later, and apply when you’re ready.
        </EmptyState>
      ) : shown.length === 0 ? (
        <EmptyState title="No saved roles match your search" />
      ) : (
        <ul className="stagger space-y-2.5">
          {shown.map(({ opportunity, savedOn }) => (
            <li key={opportunity!.slug}>
              <OpportunityCard opportunity={opportunity!} layout="saved" savedOn={savedOn} />
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-5 rounded-lg border border-line bg-ice-soft p-6">
        <span className="flex size-14 items-center justify-center rounded-lg bg-white text-blue">
          <Bookmark aria-hidden="true" />
        </span>
        <div className="flex-1 basis-60">
          <h2 className="text-2xl">Looking for more opportunities?</h2>
          <p className="text-sm text-muted">Explore new roles across our teams and find the right fit for your next chapter.</p>
        </div>
        <Link href="/opportunities" className={buttonClass()}>
          Explore Opportunities
        </Link>
      </div>
    </div>
  );
}
