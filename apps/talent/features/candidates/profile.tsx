"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FileText, Layers, Mail, Pencil, Phone, Plus } from "lucide-react";
import { Select, Tabs, buttonClass } from "@avenue/ui";
import { FormDialog } from "@/components/ui/controls";
import { Avatar, Facts, NotFound, PageHeader, Panel, Status, Timeline } from "@/components/ui/page";
import { formatDate, formatMoney } from "@/lib/format";
import { activeApplication, fullName, newApplication, saveCandidate } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";
import { candidateStatus } from "./directory";
import { CandidateForm } from "./form";

type Tab = "overview" | "experience" | "documents" | "applications" | "activity";

export function CandidateProfile() {
  const { db, run, unavailable } = useStore();
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const editing = useSearchParams().get("edit") === "1";
  const [tab, setTab] = useState<Tab>("overview");
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState("");
  const candidate = db.candidates.find((c) => c.id === id);
  if (!candidate) return <NotFound what="Candidate" href="/candidates" back="Candidates directory" />;

  const name = fullName(candidate);
  const applications = db.applications.filter((a) => a.candidateId === candidate.id);
  const roleTitle = (opportunityId: string) => db.opportunities.find((o) => o.id === opportunityId)?.title ?? "Opportunity";
  const open = db.opportunities.filter((o) => o.status === "Published");

  if (editing) {
    return (
      <>
        <PageHeader crumbs={[{ label: "Candidates", href: "/candidates" }, { label: name, href: `/candidates/${candidate.id}` }, { label: "Edit" }]} title={`Edit ${name}`} />
        <div className="max-w-4xl">
          <CandidateForm existing={candidate} onDone={() => router.replace(`/candidates/${candidate.id}`)} onCancel={() => router.replace(`/candidates/${candidate.id}`)} />
        </div>
      </>
    );
  }

  const experience = (
    <>
      <Panel title="Work experience">
        {candidate.employment.length ? (
          <ol className="space-y-4 text-sm">
            {candidate.employment.map((job) => (
              <li key={`${job.title}-${job.period}`}>
                <p className="font-semibold text-navy">{job.title}</p>
                <p className="text-xs text-muted">
                  {job.employer} · {job.period}
                </p>
                <ul className="mt-1 list-disc pl-5">
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-muted">
            {candidate.currentRole}
            {candidate.employer && ` at ${candidate.employer}`}. No detailed history captured.
          </p>
        )}
      </Panel>
      <Panel title="Education and certifications">
        <ul className="space-y-3 text-sm">
          {(candidate.education.length ? candidate.education : [{ qualification: candidate.qualification, institution: "", period: "" }]).map((study) => (
            <li key={study.qualification}>
              <p className="font-semibold text-navy">{study.qualification}</p>
              <p className="text-xs text-muted">{[study.institution, study.period].filter(Boolean).join(" · ")}</p>
            </li>
          ))}
          {candidate.certifications.map((certification) => (
            <li key={certification}>{certification}</li>
          ))}
        </ul>
      </Panel>
    </>
  );

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Candidates", href: "/candidates" }, { label: name }]}
        title={name}
        description={`${candidate.currentRole} · ${candidate.location} · ${candidate.ref}`}
        actions={
          <>
            <Status value={candidateStatus(db, candidate)} />
            <button
              type="button"
              className={buttonClass({ variant: "outline" })}
              onClick={() => run((s, actor) => saveCandidate(s, actor, { ...candidate, inTalentPool: !candidate.inTalentPool }), candidate.inTalentPool ? "Removed from the talent pool." : "Added to the talent pool.")}
            >
              <Layers aria-hidden="true" className="size-4" /> {candidate.inTalentPool ? "Remove from pool" : "Add to Talent Pool"}
            </button>
            <button type="button" className={buttonClass({ variant: "outline" })} onClick={() => setApplying(true)}>
              <Plus aria-hidden="true" className="size-4" /> Add to opportunity
            </button>
            <Link href={`/candidates/${candidate.id}?edit=1`} className={buttonClass()}>
              <Pencil aria-hidden="true" className="size-4" /> Edit
            </Link>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-4 text-sm">
        <Avatar name={name} size="lg" />
        <span className="inline-flex items-center gap-2">
          <Mail aria-hidden="true" className="size-4 text-muted" /> {candidate.email}
        </span>
        <span className="inline-flex items-center gap-2">
          <Phone aria-hidden="true" className="size-4 text-muted" /> {candidate.phone}
        </span>
        <button type="button" className={buttonClass({ variant: "link", size: "inline" })} onClick={() => unavailable("Sending messages")}>
          Send a message
        </button>
      </div>
      <div className="mb-4">
        <Tabs
          label="Profile sections"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "overview", label: "Overview" },
            { id: "experience", label: "Experience" },
            { id: "documents", label: `Documents (${candidate.documents.length})` },
            { id: "applications", label: `Applications (${applications.length})` },
            { id: "activity", label: "Activity" },
          ]}
        />
      </div>

      {tab === "overview" && (
        <div className="grid gap-4 xl:grid-cols-[18rem_1fr_20rem]">
          <Panel title="Candidate summary">
            <Facts
              items={[
                ["Source", candidate.source],
                ["Added", formatDate(candidate.addedAt)],
                ["Experience", `${candidate.experienceYears} years`],
                ["Availability", candidate.availability],
                ["Expects", candidate.salaryExpectation ? formatMoney(candidate.salaryExpectation) : "Not stated"],
                ["Consent", <Status key="consent" value={candidate.consent.status} />],
              ]}
            />
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {candidate.skills.map((skill) => (
                <li key={skill} className="rounded-full bg-ice-soft px-2.5 py-1 text-xs">
                  {skill}
                </li>
              ))}
            </ul>
          </Panel>
          <div className="min-w-0 space-y-4">
            <Panel title="About">
              <p className="text-sm">{candidate.summary || "No summary yet."}</p>
            </Panel>
            {experience}
          </div>
          <Panel title="Recent activity">
            <Timeline items={candidate.activity.slice(0, 5).map((a) => ({ ...a, at: formatDate(a.at) }))} />
          </Panel>
        </div>
      )}
      {tab === "experience" && <div className="max-w-3xl space-y-4">{experience}</div>}
      {tab === "documents" && (
        <Panel className="max-w-3xl">
          {candidate.documents.length ? (
            <ul className="divide-y divide-line">
              {candidate.documents.map((doc) => (
                <li key={doc.name} className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className="flex min-w-0 items-center gap-3 text-sm">
                    <FileText aria-hidden="true" className="size-5 shrink-0 text-blue" />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{doc.name}</span>
                      <span className="block text-xs text-muted">
                        {doc.kind} · {doc.size} · {formatDate(doc.at)}
                      </span>
                    </span>
                  </span>
                  <button type="button" className={buttonClass({ variant: "outline", size: "sm" })} onClick={() => unavailable("Opening documents")}>
                    View
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No documents.</p>
          )}
        </Panel>
      )}
      {tab === "applications" && (
        <Panel className="max-w-3xl">
          {applications.length ? (
            <ul className="divide-y divide-line">
              {applications.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
                  <span>
                    <Link href={`/applications/${a.id}`} className="font-semibold text-navy hover:underline">
                      {roleTitle(a.opportunityId)}
                    </Link>
                    <span className="block text-xs text-muted">
                      {a.ref} · applied {formatDate(a.appliedAt)}
                    </span>
                  </span>
                  <Status value={a.stage} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No applications.</p>
          )}
        </Panel>
      )}
      {tab === "activity" && (
        <Panel className="max-w-3xl">
          <Timeline items={candidate.activity.map((a) => ({ ...a, at: formatDate(a.at) }))} />
        </Panel>
      )}

      <FormDialog
        open={applying}
        onClose={() => {
          setApplying(false);
          setApplyError("");
        }}
        title="Add to opportunity"
        description={`Create an application for ${name}.`}
        submit="Create application"
        onSubmit={(data) => {
          const opportunityId = String(data.get("opportunity"));
          if (!opportunityId) {
            setApplyError("Choose an opportunity.");
            return false;
          }
          if (activeApplication(db, candidate.id, opportunityId)) {
            setApplyError("There is already an open application for this role.");
            return false;
          }
          run((s, actor) => newApplication(s, actor, candidate.id, opportunityId).db, "Application created.");
          setTab("applications");
        }}
      >
        <Select label="Opportunity" name="opportunity" error={applyError}>
          <option value="">Choose an opportunity</option>
          {open.map((o) => (
            <option key={o.id} value={o.id}>
              {o.title} ({o.location})
            </option>
          ))}
        </Select>
      </FormDialog>
    </>
  );
}
