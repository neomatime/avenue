"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { CalendarDays, FileText, Handshake, XCircle } from "lucide-react";
import { Checkbox, Select, Tabs, Textarea, buttonClass, cn } from "@avenue/ui";
import { Rating, useConfirm } from "@/components/ui/controls";
import { Facts, NotFound, PageHeader, Panel, Person, Status, Timeline } from "@/components/ui/page";
import { formatDate } from "@/lib/format";
import { TODAY } from "@/lib/mock-data/seed";
import { stages, type Application, type Stage } from "@/lib/mock-data/types";
import { candidateOf, closedStages, fullName, moveApplication, newId, roleOf, saveApplication, userName, weightedScore } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

export const criteria = [
  { id: "experience", label: "Relevant experience", weight: 40 },
  { id: "technical", label: "Technical skills", weight: 35 },
  { id: "communication", label: "Communication and collaboration", weight: 25 },
];
const checks = ["Meets minimum qualifications", "Meets experience requirement", "Right to work confirmed", "Salary expectation within range"];

export function ApplicationDetails() {
  const { db } = useStore();
  const { id } = useParams<{ id: string }>();
  const application = db.applications.find((a) => a.id === id);
  if (!application) return <NotFound what="Application" href="/applications" back="All applications" />;
  return <Details key={application.id} application={application} />;
}

function Details({ application }: { application: Application }) {
  const { db, run, user } = useStore();
  const { ask, dialog } = useConfirm();
  const [tab, setTab] = useState<"evaluation" | "application" | "notes" | "history">("evaluation");
  const [comments, setComments] = useState(application.comments);
  const [note, setNote] = useState("");
  const candidate = candidateOf(db, application);
  const role = roleOf(db, application);
  const name = fullName(candidate);
  const closed = closedStages.includes(application.stage);
  const score = weightedScore(criteria, application.scores);
  const patch = (changes: Partial<Application>, message?: string, action?: string) => run((s, actor) => saveApplication(s, actor, { ...s.applications.find((a) => a.id === application.id)!, ...changes }, action), message);
  const move = (stage: Stage) => run((s, actor) => moveApplication(s, actor, application.id, stage), `${name} moved to ${stage}.`);
  const interviews = db.interviews.filter((i) => i.applicationId === application.id);
  const offer = db.offers.find((o) => o.applicationId === application.id);

  const decide = (recommendation: "Advance" | "Hold" | "Reject") => {
    if (recommendation === "Reject") {
      ask({
        title: "Reject application?",
        body: `${name} will be marked as not proceeding for ${role.title}. No message is sent.`,
        action: "Reject",
        danger: true,
        onConfirm: () => {
          patch({ recommendation, comments });
          move("Rejected");
        },
      });
      return;
    }
    patch({ recommendation, comments }, `Recommendation recorded: ${recommendation}.`);
    if (recommendation === "Advance") {
      const next = stages[stages.indexOf(application.stage) + 1];
      // Offers are made from the offer form, not by stepping the stage.
      if (next && !["Offer", "Hired", "Rejected", "Withdrawn"].includes(next)) move(next);
    }
  };

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Applications", href: "/applications" }, { label: application.ref }]}
        title="Application Details"
        description="Screen, evaluate and decide on this application."
        actions={
          <>
            {!closed && (
              <Link href={`/interviews/schedule?application=${application.id}`} className={buttonClass({ variant: "outline" })}>
                <CalendarDays aria-hidden="true" className="size-4" /> Schedule Interview
              </Link>
            )}
            {!closed && !offer && (
              <Link href={`/offers/create?application=${application.id}`} className={buttonClass({ variant: "outline" })}>
                <Handshake aria-hidden="true" className="size-4" /> Create Offer
              </Link>
            )}
            {offer && (
              <Link href={`/offers/${offer.id}`} className={buttonClass({ variant: "outline" })}>
                View offer
              </Link>
            )}
            {!closed && (
              <button type="button" className={buttonClass({ variant: "outline" })} onClick={() => decide("Reject")}>
                <XCircle aria-hidden="true" className="size-4" /> Reject
              </button>
            )}
          </>
        }
      />

      <Panel className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
          <Person name={name} detail={`${candidate.email} · ${candidate.location} · ${candidate.experienceYears} years`} href={`/candidates/${candidate.id}`} />
          <p>
            <span className="block text-xs text-muted">Applied for</span>
            <Link href={`/opportunities/${role.id}`} className="font-semibold text-navy hover:underline">
              {role.title}
            </Link>
          </p>
          <p>
            <span className="block text-xs text-muted">Application date</span>
            <span className="font-semibold">{formatDate(application.appliedAt)}</span>
          </p>
          <Select label="Current stage" className="w-44" value={application.stage} onChange={(event) => move(event.target.value as Stage)}>
            {stages.map((stage) => (
              <option key={stage}>{stage}</option>
            ))}
          </Select>
          <Select label="Priority" className="w-32" value={application.priority} onChange={(event) => patch({ priority: event.target.value as Application["priority"] }, "Priority updated.")}>
            {["High", "Medium", "Low"].map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </Select>
        </div>
      </Panel>

      <div className="mb-4">
        <Tabs
          label="Application sections"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "evaluation", label: "Screening & evaluation" },
            { id: "application", label: "Answers & documents" },
            { id: "notes", label: `Internal notes (${application.notes.length})` },
            { id: "history", label: "History" },
          ]}
        />
      </div>

      {tab === "evaluation" && (
        <div className="grid gap-4 xl:grid-cols-[18rem_1fr_19rem]">
          <Panel title="Screening checklist">
            <div className="space-y-2.5">
              {checks.map((check) => (
                <Checkbox key={check} checked={!!application.checklist[check]} onChange={(event) => patch({ checklist: { ...application.checklist, [check]: event.target.checked } })}>
                  {check}
                </Checkbox>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted">
              {checks.filter((c) => application.checklist[c]).length} of {checks.length} confirmed
            </p>
          </Panel>
          <Panel title="Evaluation criteria" action={<span className="rounded-full bg-ice px-3 py-1 text-sm font-semibold">Total score: {score} / 100</span>}>
            <div className="divide-y divide-line">
              {criteria.map((c) => (
                <Rating key={c.id} label={`${c.label} (${c.weight}%)`} value={application.scores[c.id] ?? 0} onChange={(value) => patch({ scores: { ...application.scores, [c.id]: value }, rating: Math.round(weightedScore(criteria, { ...application.scores, [c.id]: value }) / 20) })} />
              ))}
            </div>
            <Textarea label="Evaluator comments" rows={4} className="mt-3" maxLength={500} value={comments} onChange={(event) => setComments(event.target.value)} />
            <button type="button" className={buttonClass({ variant: "outline", className: "mt-2" })} onClick={() => patch({ comments }, "Evaluation saved.", "Saved evaluation")}>
              Save evaluation
            </button>
          </Panel>
          <div className="space-y-4">
            <Panel title="Decision">
              <p className="mb-2 text-sm text-muted">{application.recommendation ? `Current recommendation: ${application.recommendation}` : "No recommendation yet."}</p>
              <div className="grid gap-2">
                {(
                  [
                    ["Advance", "Progress to the next stage"],
                    ["Hold", "Keep for further review"],
                    ["Reject", "Do not progress"],
                  ] as const
                ).map(([value, hint]) => (
                  <button key={value} type="button" disabled={closed} aria-pressed={application.recommendation === value} onClick={() => decide(value)} className={cn("rounded-md border px-3 py-2 text-left text-sm disabled:opacity-50", application.recommendation === value ? "border-navy bg-ice" : "border-line hover:bg-ice-soft")}>
                    <span className="block font-semibold">{value}</span>
                    <span className="block text-xs text-muted">{hint}</span>
                  </button>
                ))}
              </div>
            </Panel>
            <Panel title="Interviews">
              {interviews.length ? (
                <ul className="space-y-2 text-sm">
                  {interviews.map((i) => (
                    <li key={i.id} className="flex items-center justify-between gap-2">
                      <Link href={`/interviews/${i.id}`} className="font-medium text-navy hover:underline">
                        {i.type}
                      </Link>
                      <Status value={i.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">None scheduled.</p>
              )}
            </Panel>
          </div>
        </div>
      )}

      {tab === "application" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Screening answers">
            {application.answers.length ? <Facts items={application.answers.map((a) => [a.question, a.answer])} /> : <p className="text-sm text-muted">This application was added by the team, so there are no answers.</p>}
          </Panel>
          <Panel title="CV preview">
            <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-md border border-dashed border-line-strong bg-canvas p-6 text-center">
              <FileText aria-hidden="true" className="size-10 text-blue" />
              <p className="text-sm font-medium">{candidate.documents[0]?.name ?? "No CV attached"}</p>
              <p className="max-w-xs text-xs text-muted">The preview is a placeholder. No real documents are stored in this demonstration.</p>
            </div>
          </Panel>
        </div>
      )}

      {tab === "notes" && (
        <Panel title="Internal notes" className="max-w-3xl">
          <Textarea label="Add a note" rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
          <button
            type="button"
            disabled={!note.trim()}
            className={buttonClass({ className: "mt-2" })}
            onClick={() => {
              patch({ notes: [{ id: newId("n"), at: TODAY, by: user.name, text: note.trim() }, ...application.notes] }, "Note added.", "Added note");
              setNote("");
            }}
          >
            Add note
          </button>
          <ul className="mt-4 space-y-3 text-sm">
            {application.notes.map((n) => (
              <li key={n.id} className="rounded-md bg-ice-soft px-3 py-2">
                <p>{n.text}</p>
                <p className="mt-1 text-xs text-muted">
                  {n.by} · {formatDate(n.at)}
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {tab === "history" && (
        <Panel title="Application history" className="max-w-3xl">
          <Timeline items={application.history.map((h) => ({ ...h, at: formatDate(h.at) }))} />
          <p className="mt-3 text-xs text-muted">Recruiter: {userName(db, application.recruiterId)}</p>
        </Panel>
      )}
      {dialog}
    </>
  );
}
