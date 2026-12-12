"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { CalendarClock, XCircle } from "lucide-react";
import { Alert, Select, Textarea, buttonClass } from "@avenue/ui";
import { Rating, useConfirm } from "@/components/ui/controls";
import { Facts, NotFound, PageHeader, Panel, Person, Status } from "@/components/ui/page";
import { formatDate } from "@/lib/format";
import type { Interview } from "@/lib/mock-data/types";
import { candidateOf, fullName, log, roleOf, upsert } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

const competencies = [
  { id: "technical", label: "Technical knowledge" },
  { id: "problem", label: "Problem solving" },
  { id: "communication", label: "Communication" },
  { id: "teamwork", label: "Teamwork and values" },
];

export function InterviewDetails() {
  const { db } = useStore();
  const { id } = useParams<{ id: string }>();
  const interview = db.interviews.find((i) => i.id === id);
  if (!interview) return <NotFound what="Interview" href="/interviews" back="All interviews" />;
  return <Details key={interview.id} interview={interview} />;
}

function Details({ interview }: { interview: Interview }) {
  const { db, run } = useStore();
  const { ask, dialog } = useConfirm();
  const [ratings, setRatings] = useState(interview.ratings);
  const [feedback, setFeedback] = useState(interview.feedback);
  const [recommendation, setRecommendation] = useState(interview.recommendation);
  const [error, setError] = useState("");
  const application = db.applications.find((a) => a.id === interview.applicationId)!;
  const candidate = candidateOf(db, application);
  const role = roleOf(db, application);
  const given = competencies.filter((c) => ratings[c.id]);
  const overall = given.length ? (given.reduce((sum, c) => sum + ratings[c.id]!, 0) / given.length).toFixed(1) : "Not rated";
  const active = interview.status === "Scheduled" || interview.status === "Pending";
  const cancelled = interview.status === "Cancelled";

  const save = (changes: Partial<Interview>, message: string, action: string) =>
    run((s, actor) => log({ ...s, interviews: upsert(s.interviews, { ...interview, ratings, feedback, recommendation, ...changes }) }, actor, "Interviews", action, application.ref, interview.type), message);

  const submit = () => {
    if (given.length < competencies.length) return setError("Rate every competency before submitting.");
    if (!recommendation) return setError("Choose a recommendation before submitting.");
    setError("");
    save({ status: "Completed" }, "Scorecard submitted.", "Submitted scorecard");
  };

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Interviews", href: "/interviews" }, { label: interview.type }]}
        title="Interview Details & Scorecard"
        description={`${interview.type} for ${role.title}`}
        actions={
          <>
            <Status value={interview.status} />
            {active && (
              <>
                <Link href={`/interviews/schedule?reschedule=${interview.id}`} className={buttonClass({ variant: "outline" })}>
                  <CalendarClock aria-hidden="true" className="size-4" /> Reschedule
                </Link>
                <button
                  type="button"
                  className={buttonClass({ variant: "outline" })}
                  onClick={() => ask({ title: "Cancel interview?", body: `The ${interview.type.toLowerCase()} with ${fullName(candidate)} will be cancelled.`, action: "Cancel interview", danger: true, onConfirm: () => save({ status: "Cancelled" }, "Interview cancelled.", "Cancelled interview") })}
                >
                  <XCircle aria-hidden="true" className="size-4" /> Cancel interview
                </button>
              </>
            )}
          </>
        }
      />
      <div className="grid gap-4 xl:grid-cols-[20rem_1fr]">
        <div className="space-y-4">
          <Panel title="Candidate">
            <Person name={fullName(candidate)} detail={application.ref} href={`/candidates/${candidate.id}`} />
            <Link href={`/applications/${application.id}`} className={buttonClass({ variant: "outline", size: "sm", className: "mt-3 w-full" })}>
              View application
            </Link>
          </Panel>
          <Panel title="Interview information">
            <Facts
              items={[
                ["Date", formatDate(interview.date)],
                ["Time", `${interview.start} to ${interview.end}`],
                ["Format", interview.format],
                ["Location or link", interview.location],
                ["Instructions", interview.instructions || "None"],
              ]}
            />
          </Panel>
          <Panel title="Interview panel">
            <ul className="space-y-3">
              {interview.panelIds.map((id) => {
                const member = db.users.find((u) => u.id === id)!;
                return (
                  <li key={id}>
                    <Person name={member.name} detail={member.title} />
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
        <Panel title="Competency scorecard" action={<span className="rounded-full bg-ice px-3 py-1 text-sm font-semibold">Average: {overall}</span>}>
          {cancelled && <Alert className="mb-3">This interview was cancelled, so it cannot be scored.</Alert>}
          <p className="mb-2 text-xs text-muted">1 is poor and 5 is excellent.</p>
          <div className="divide-y divide-line">
            {competencies.map((c) => (
              <Rating key={c.id} label={c.label} disabled={cancelled} value={ratings[c.id] ?? 0} onChange={(value) => setRatings((r) => ({ ...r, [c.id]: value }))} />
            ))}
          </div>
          <Textarea label="Overall interview feedback" rows={4} className="mt-3" disabled={cancelled} value={feedback} onChange={(e) => setFeedback(e.target.value)} />
          <Select label="Recommendation" className="mt-3 max-w-sm" disabled={cancelled} value={recommendation} onChange={(e) => setRecommendation(e.target.value as Interview["recommendation"])}>
            <option value="">Choose a recommendation</option>
            <option value="Progress">Progress</option>
            <option value="Hold">Hold</option>
            <option value="Do not progress">Do not progress</option>
          </Select>
          {error && (
            <Alert tone="danger" className="mt-3">
              {error}
            </Alert>
          )}
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button type="button" disabled={cancelled} className={buttonClass({ variant: "outline" })} onClick={() => save({}, "Scorecard saved as a draft.", "Saved scorecard")}>
              Save as draft
            </button>
            <button type="button" disabled={cancelled} className={buttonClass()} onClick={submit}>
              Submit scorecard
            </button>
          </div>
        </Panel>
      </div>
      {dialog}
    </>
  );
}
