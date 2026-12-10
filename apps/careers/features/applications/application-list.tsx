"use client";

import { Badge, EmptyState, Tabs, buttonClass } from "@avenue/ui";
import { ArrowRight, FileText } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useDemo } from "@/features/demo-state";
import { formatDate } from "@/lib/format";
import { statusSteps, type Application } from "@/lib/mock-data/types";
import { getOpportunity } from "@/lib/mock-services/opportunities";

export const statusBadge = (application: Application) =>
  application.withdrawn ? <Badge tone="neutral">Withdrawn</Badge> : <Badge tone={application.step === statusSteps.length - 1 ? "success" : "ice"}>{statusSteps[application.step]}</Badge>;

function Row({ title, meta, badge, href, action }: { title: string; meta: string; badge: React.ReactNode; href: string; action: string }) {
  return (
    <li className="flex flex-wrap items-center gap-4 rounded-lg border border-line bg-white p-4 sm:px-6">
      <div className="min-w-0 flex-1 basis-56">
        <h3 className="text-lg">{title}</h3>
        <p className="text-sm text-muted">{meta}</p>
      </div>
      {badge}
      <Link href={href} className={buttonClass({ variant: "outline", size: "sm" })} aria-label={`${action}: ${title}`}>
        {action} <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </li>
  );
}

export function ApplicationRows({ applications }: { applications: Application[] }) {
  return (
    <ul className="space-y-2.5">
      {applications.map((a) => (
        <Row key={a.reference} title={getOpportunity(a.opportunitySlug)?.title ?? a.opportunitySlug} meta={`${a.reference} · Submitted ${formatDate(a.submittedAt)}`} badge={statusBadge(a)} href={`/account/applications/${a.reference}`} action="View details" />
      ))}
    </ul>
  );
}

type Tab = "all" | "active" | "drafts" | "closed";

export function ApplicationList() {
  const { applications, drafts } = useDemo();
  const [tab, setTab] = useState<Tab>("all");
  const finished = (a: Application) => a.withdrawn || a.step === statusSteps.length - 1;
  const shown = tab === "drafts" ? [] : applications.filter((a) => (tab === "all" ? true : tab === "active" ? !finished(a) : finished(a)));
  const draftSlugs = tab === "all" || tab === "drafts" ? Object.keys(drafts) : [];

  return (
    <div className="space-y-4">
      <Tabs label="Filter applications" value={tab} onChange={setTab} tabs={[{ id: "all", label: "All" }, { id: "active", label: "In progress" }, { id: "drafts", label: "Drafts" }, { id: "closed", label: "Closed" }]} />
      {draftSlugs.length > 0 && (
        <ul className="space-y-2.5">
          {draftSlugs.map((slug) => (
            <Row key={slug} title={getOpportunity(slug)?.title ?? slug} meta="Not yet submitted" badge={<Badge tone="neutral">Draft</Badge>} href={`/opportunities/${slug}/apply`} action="Resume" />
          ))}
        </ul>
      )}
      <ApplicationRows applications={shown} />
      {shown.length + draftSlugs.length === 0 && (
        <EmptyState icon={<FileText aria-hidden="true" />} title="Nothing here yet" action={<Link href="/opportunities" className={buttonClass()}>Explore Opportunities</Link>}>
          Applications in this view will appear here.
        </EmptyState>
      )}
    </div>
  );
}
