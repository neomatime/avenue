"use client";

import { Alert, EmptyState, Overlay, buttonClass } from "@avenue/ui";
import { FileText } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { StatusTimeline } from "@/components/applications/status-timeline";
import { useDemo } from "@/features/demo-state";
import { formatDate, formatSize } from "@/lib/format";
import { categoryName } from "@/lib/mock-data/categories";
import { getOpportunity } from "@/lib/mock-services/opportunities";
import { statusBadge } from "./application-list";

export function ApplicationDetail({ reference }: { reference: string }) {
  const { applications, withdraw } = useDemo();
  const [confirm, setConfirm] = useState(false);
  const application = applications.find((a) => a.reference === reference);
  const opportunity = application && getOpportunity(application.opportunitySlug);

  if (!application || !opportunity) {
    return (
      <EmptyState title="Application not found" action={<Link href="/account/applications" className={buttonClass()}>Back to My Applications</Link>}>
        Applications submitted in this demonstration are cleared when the page is reloaded.
      </EmptyState>
    );
  }

  const facts = [
    ["Application reference", application.reference],
    ["Submitted", formatDate(application.submittedAt)],
    ["Department", categoryName(opportunity.categorySlug)],
    ["Location", opportunity.location],
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl">{opportunity.title}</h2>
          {statusBadge(application)}
        </div>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-4">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt className="text-xs text-muted">{term}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-lg border border-line bg-white p-5 sm:p-6">
        <h2 className="mb-5 text-2xl">Application progress</h2>
        {application.withdrawn ? <Alert>You withdrew this application. It will not progress further.</Alert> : <StatusTimeline current={application.step} />}
      </section>

      <section className="rounded-lg border border-line bg-white p-5 sm:p-6">
        <h2 className="mb-2 text-2xl">Submitted documents</h2>
        <ul className="divide-y divide-line text-sm">
          {application.documents.map((d) => (
            <li key={d.name} className="flex items-center gap-3 py-2.5">
              <FileText aria-hidden="true" className="size-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{d.name}</span>
              <span className="text-muted">{formatSize(d.size)}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href={`/opportunities/${opportunity.slug}`} className={buttonClass({ variant: "outline" })}>
          View the opportunity
        </Link>
        {!application.withdrawn && application.step < 4 && (
          <button type="button" onClick={() => setConfirm(true)} className={buttonClass({ variant: "ghost" })}>
            Withdraw application
          </button>
        )}
      </div>

      <Overlay open={confirm} onOpenChange={setConfirm} title="Withdraw application?" description={`Your application for ${opportunity.title} will no longer be considered.`}>
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => setConfirm(false)} className={buttonClass({ variant: "outline" })}>
            Keep application
          </button>
          <button
            type="button"
            onClick={() => {
              withdraw(application.reference);
              setConfirm(false);
            }}
            className={buttonClass()}
          >
            Withdraw
          </button>
        </div>
      </Overlay>
    </div>
  );
}
