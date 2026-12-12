"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Archive, ArchiveRestore, Pencil } from "lucide-react";
import { Tabs, buttonClass } from "@avenue/ui";
import { Switch, useConfirm } from "@/components/ui/controls";
import { Facts, NotFound, PageHeader, Panel, Person, Status, Timeline } from "@/components/ui/page";
import { formatDate, formatMoney } from "@/lib/format";
import { applicationsFor, candidateOf, fullName, saveOpportunity, setOpportunityStatus, userName } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

type Tab = "overview" | "applications" | "questions" | "activity";

export function OpportunityDetails() {
  const { db, run } = useStore();
  const { id } = useParams<{ id: string }>();
  const { ask, dialog } = useConfirm();
  const [tab, setTab] = useState<Tab>("overview");
  const role = db.opportunities.find((o) => o.id === id);
  if (!role) return <NotFound what="Opportunity" href="/opportunities" back="All opportunities" />;
  const applications = applicationsFor(db, role.id);
  const activity = db.audit.filter((a) => a.record === role.ref);

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Opportunities", href: "/opportunities" }, { label: role.title }]}
        title={role.title}
        description={`${role.ref} · ${role.department} · ${role.location}`}
        actions={
          <>
            <Status value={role.status} />
            {role.status === "Archived" ? (
              <button type="button" className={buttonClass({ variant: "outline" })} onClick={() => run((s, actor) => setOpportunityStatus(s, actor, [role.id], "Draft"), `${role.title} restored as a draft.`)}>
                <ArchiveRestore aria-hidden="true" className="size-4" /> Restore
              </button>
            ) : (
              <button
                type="button"
                className={buttonClass({ variant: "outline" })}
                onClick={() => ask({ title: "Archive opportunity?", body: `${role.title} will stop accepting applications.`, action: "Archive", onConfirm: () => run((s, actor) => setOpportunityStatus(s, actor, [role.id], "Archived"), `${role.title} archived.`) })}
              >
                <Archive aria-hidden="true" className="size-4" /> Archive
              </button>
            )}
            <Link href={`/opportunities/create?edit=${role.id}`} className={buttonClass()}>
              <Pencil aria-hidden="true" className="size-4" /> Edit
            </Link>
          </>
        }
      />
      <div className="mb-4">
        <Tabs
          label="Opportunity sections"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "overview", label: "Overview" },
            { id: "applications", label: `Applications (${applications.length})` },
            { id: "questions", label: `Screening questions (${role.questions.length})` },
            { id: "activity", label: "Activity" },
          ]}
        />
      </div>

      {tab === "overview" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
          <Panel title="Job description">
            <div className="space-y-4 text-sm">
              <p>{role.description}</p>
              {[
                ["Responsibilities", role.responsibilities],
                ["Qualifications", [...role.qualifications, `Experience: ${role.experience}`]],
                ["Benefits", role.benefits],
              ].map(([heading, items]) => (
                <div key={heading as string}>
                  <h3 className="text-sm text-navy">{heading}</h3>
                  <ul className="mt-1 list-disc pl-5">
                    {(items as string[]).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Panel>
          <div className="space-y-4">
            <Panel title="Key details">
              <Facts
                items={[
                  ["Category", role.category],
                  ["Employment type", role.employmentType],
                  ["Work arrangement", role.workArrangement],
                  ["Level", role.seniority],
                  ["Salary", `${formatMoney(role.salaryMin)} to ${formatMoney(role.salaryMax)}`],
                  ["Vacancies", role.vacancies],
                  ["Created", formatDate(role.createdAt)],
                  ["Closing date", formatDate(role.closingDate)],
                ]}
              />
              {role.status === "Published" && (
                <div className="mt-3 border-t border-line pt-3">
                  <Switch label="Featured on Careers" checked={role.featured} onChange={(featured) => run((s, actor) => saveOpportunity(s, actor, { ...role, featured }), featured ? "Now featured." : "No longer featured.")} />
                </div>
              )}
            </Panel>
            <Panel title="Hiring team">
              <ul className="space-y-3">
                <li>
                  <Person name={userName(db, role.ownerId)} detail="Recruiter (owner)" />
                </li>
                <li>
                  <Person name={userName(db, role.managerId)} detail="Hiring manager" />
                </li>
              </ul>
            </Panel>
          </div>
        </div>
      )}

      {tab === "applications" && (
        <Panel>
          {applications.length ? (
            <ul className="divide-y divide-line">
              {applications.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <Person name={fullName(candidateOf(db, a))} detail={`Applied ${formatDate(a.appliedAt)} via ${a.source}`} href={`/applications/${a.id}`} />
                  <Status value={a.stage} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No applications yet.</p>
          )}
        </Panel>
      )}

      {tab === "questions" && (
        <Panel>
          <ol className="list-decimal space-y-2 pl-5 text-sm">
            {role.questions.map((q) => (
              <li key={q.id}>
                {q.label} <span className="text-muted">({q.type}, {q.required ? "mandatory" : "optional"})</span>
              </li>
            ))}
          </ol>
        </Panel>
      )}

      {tab === "activity" && (
        <Panel>
          <Timeline items={[...activity.map((a) => ({ at: formatDate(a.at), text: `${a.action}${a.detail ? `: ${a.detail}` : ""}`, by: a.user })), { at: formatDate(role.createdAt), text: "Opportunity created", by: userName(db, role.ownerId) }]} />
        </Panel>
      )}
      {dialog}
    </>
  );
}
