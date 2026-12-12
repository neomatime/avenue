"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { BarChart3, CheckCircle2, ClipboardList, Clock, Plus } from "lucide-react";
import { Alert, DatePicker, Input, Select, Textarea, buttonClass } from "@avenue/ui";
import { ActionMenu, FormDialog } from "@/components/ui/controls";
import { DataTable } from "@/components/ui/data-table";
import { Facts, Kpis, NotFound, PageHeader, Panel, Person, Status } from "@/components/ui/page";
import { formatDate } from "@/lib/format";
import { TODAY, addDays, assessmentSections } from "@/lib/mock-data/seed";
import type { Assessment } from "@/lib/mock-data/types";
import { assessmentScore, candidateOf, closedStages, fullName, log, newId, roleOf, upsert } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

const types: Assessment["type"][] = ["Technical", "Aptitude", "Behavioural", "Situational", "Skills"];
const assessmentStatuses = ["Not Started", "In Progress", "Completed", "Expired"];

export function AssessmentRegister() {
  const { db, run } = useStore();
  const [creating, setCreating] = useState(false);
  const [due, setDue] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const info = (a: Assessment) => {
    const application = db.applications.find((x) => x.id === a.applicationId)!;
    return { name: fullName(candidateOf(db, application)), role: roleOf(db, application).title };
  };
  const completed = db.assessments.filter((a) => a.status === "Completed");

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Assessments" }]}
        title="Assessments"
        description="Assign candidate assessments, track completion and review results."
        actions={
          <button type="button" className={buttonClass()} onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" className="size-4" /> Create Assessment
          </button>
        }
      />
      <Kpis
        items={[
          { icon: ClipboardList, value: db.assessments.length, label: "Total assessments" },
          { icon: Clock, value: db.assessments.filter((a) => a.status === "In Progress" || a.status === "Not Started").length, label: "Outstanding" },
          { icon: CheckCircle2, value: completed.length, label: "Completed" },
          { icon: BarChart3, value: `${completed.length ? Math.round(completed.reduce((sum, a) => sum + assessmentScore(a.sections), 0) / completed.length) : 0}%`, label: "Average score" },
        ]}
      />
      <DataTable
        label="Assessments"
        noun="assessments"
        rows={db.assessments}
        getId={(a) => a.id}
        searchText={(a) => `${a.name}|${info(a).name}|${info(a).role}`}
        searchPlaceholder="Search by assessment, candidate or role…"
        filters={[
          { id: "type", label: "Types", options: types, match: (a, v) => a.type === v },
          { id: "status", label: "Statuses", options: assessmentStatuses, match: (a, v) => a.status === v },
        ]}
        columns={[
          { id: "name", header: "Assessment", sort: (a) => a.name, cell: (a) => <span className="block min-w-48"><Link href={`/assessments/${a.id}`} className="font-semibold text-navy hover:underline">{a.name}</Link><span className="block text-xs text-muted">{a.type}</span></span> },
          { id: "candidate", header: "Candidate", sort: (a) => info(a).name, cell: (a) => <Person name={info(a).name} detail={info(a).role} /> },
          { id: "due", header: "Due date", sort: (a) => a.dueAt, cell: (a) => <span className="whitespace-nowrap">{formatDate(a.dueAt)}</span> },
          {
            id: "progress",
            header: "Progress",
            sort: (a) => a.progress,
            cell: (a) => (
              <span className="flex items-center gap-2">
                <progress value={a.progress} max={100} aria-label={`${a.name} progress`} className="h-2 w-20 accent-navy" />
                <span className="text-xs">{a.progress}%</span>
              </span>
            ),
          },
          { id: "score", header: "Score", sort: (a) => (a.status === "Completed" ? assessmentScore(a.sections) : -1), cell: (a) => (a.status === "Completed" ? `${assessmentScore(a.sections)}%` : "Not yet") },
          { id: "status", header: "Status", sort: (a) => a.status, cell: (a) => <Status value={a.status} /> },
          { id: "actions", header: "Actions", cell: (a) => <ActionMenu label={`Actions for ${a.name}, ${info(a).name}`} actions={[{ label: "View details", href: `/assessments/${a.id}` }, { label: "View application", href: `/applications/${a.applicationId}` }]} /> },
        ]}
      />
      <FormDialog
        open={creating}
        onClose={() => {
          setCreating(false);
          setErrors({});
          setDue("");
        }}
        title="Create assessment"
        submit="Assign assessment"
        onSubmit={(data) => {
          const name = String(data.get("name") ?? "").trim();
          const applicationId = String(data.get("application"));
          const found: Record<string, string> = {};
          if (!name) found.name = "Enter a name.";
          if (!applicationId) found.application = "Choose a candidate.";
          if (!due) found.due = "Choose a due date.";
          setErrors(found);
          if (Object.keys(found).length) return false;
          const assessment: Assessment = {
            id: newId("s"),
            name,
            type: String(data.get("type")) as Assessment["type"],
            applicationId,
            assignedAt: TODAY,
            dueAt: due,
            status: "Not Started",
            progress: 0,
            sections: assessmentSections.map((section) => ({ name: section, max: 20, score: 0 })),
            reviewerComment: "",
            recommendation: "",
          };
          run((s, actor) => log({ ...s, assessments: upsert(s.assessments, assessment) }, actor, "Assessments", "Assigned assessment", name), "Assessment assigned. No invitation is sent in this demonstration.");
        }}
      >
        <Input label="Assessment name" name="name" required error={errors.name} />
        <Select label="Type" name="type">
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </Select>
        <Select label="Candidate and opportunity" name="application" required error={errors.application}>
          <option value="">Choose a candidate</option>
          {db.applications
            .filter((a) => !closedStages.includes(a.stage))
            .map((a) => (
              <option key={a.id} value={a.id}>
                {fullName(candidateOf(db, a))}: {roleOf(db, a).title}
              </option>
            ))}
        </Select>
        <DatePicker id="assessment-due" label="Due date" required value={due} onChange={setDue} min={addDays(TODAY, 1)} max={addDays(TODAY, 90)} error={errors.due} />
      </FormDialog>
    </>
  );
}

export function AssessmentDetails() {
  const { db } = useStore();
  const { id } = useParams<{ id: string }>();
  const assessment = db.assessments.find((a) => a.id === id);
  if (!assessment) return <NotFound what="Assessment" href="/assessments" back="All assessments" />;
  return <Details key={assessment.id} assessment={assessment} />;
}

function Details({ assessment }: { assessment: Assessment }) {
  const { db, run } = useStore();
  const [sections, setSections] = useState(assessment.sections);
  const [comment, setComment] = useState(assessment.reviewerComment);
  const [recommendation, setRecommendation] = useState(assessment.recommendation);
  const [error, setError] = useState("");
  const application = db.applications.find((a) => a.id === assessment.applicationId)!;
  const name = fullName(candidateOf(db, application));
  const completed = assessment.status === "Completed";
  const score = assessmentScore(sections);
  const save = (changes: Partial<Assessment>, message: string, action: string) =>
    run((s, actor) => log({ ...s, assessments: upsert(s.assessments, { ...assessment, sections, reviewerComment: comment, recommendation, ...changes }) }, actor, "Assessments", action, assessment.name, name), message);

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Assessments", href: "/assessments" }, { label: assessment.name }]}
        title="Assessment Details & Results"
        description={`${assessment.name} for ${name}`}
        actions={
          <>
            <Status value={assessment.status} />
            {assessment.status === "Expired" && (
              <button type="button" className={buttonClass({ variant: "outline" })} onClick={() => save({ status: "Not Started", progress: 0, dueAt: addDays(TODAY, 7) }, "Extended by seven days.", "Extended assessment")}>
                Extend by 7 days
              </button>
            )}
          </>
        }
      />
      <div className="grid gap-4 xl:grid-cols-[20rem_1fr]">
        <div className="space-y-4">
          <Panel title="Candidate">
            <Person name={name} detail={roleOf(db, application).title} href={`/candidates/${application.candidateId}`} />
            <Link href={`/applications/${application.id}`} className={buttonClass({ variant: "outline", size: "sm", className: "mt-3 w-full" })}>
              View application
            </Link>
          </Panel>
          <Panel title="Assessment">
            <Facts
              items={[
                ["Type", assessment.type],
                ["Assigned", formatDate(assessment.assignedAt)],
                ["Due", formatDate(assessment.dueAt)],
                ["Progress", `${assessment.progress}%`],
              ]}
            />
          </Panel>
          <Panel title="Overall score">
            <p className="text-4xl font-light text-navy">{completed ? `${score}%` : "Not yet"}</p>
            {completed && <p className="mt-1 text-sm text-muted">{score >= 70 ? "Meets the 70% benchmark." : "Below the 70% benchmark."}</p>}
          </Panel>
        </div>
        <Panel title="Results and review">
          {!completed && <Alert className="mb-4">Results appear once the assessment is completed. In this demonstration you can record the scores yourself.</Alert>}
          <ul className="space-y-3">
            {sections.map((section, i) => (
              <li key={section.name} className="grid items-center gap-3 sm:grid-cols-[1fr_8rem_6rem]">
                <span className="text-sm font-medium">{section.name}</span>
                <span aria-hidden="true" className="h-2.5 rounded-full bg-ice-soft">
                  <span className="block h-full rounded-full bg-blue" style={{ width: `${(section.score / section.max) * 100}%` }} />
                </span>
                <Input
                  label={`${section.name} score out of ${section.max}`}
                  hideLabel
                  type="number"
                  min={0}
                  max={section.max}
                  value={section.score}
                  onChange={(e) => setSections((all) => all.map((s, n) => (n === i ? { ...s, score: Math.max(0, Math.min(s.max, Math.round(Number(e.target.value) || 0))) } : s)))}
                />
              </li>
            ))}
          </ul>
          <Textarea label="Reviewer comments" rows={4} className="mt-4" value={comment} onChange={(e) => setComment(e.target.value)} />
          <Select label="Recommendation" className="mt-3 max-w-sm" value={recommendation} onChange={(e) => setRecommendation(e.target.value as Assessment["recommendation"])}>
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
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className={buttonClass({ variant: "outline" })} onClick={() => save({}, "Review saved.", "Saved assessment review")}>
              Save review
            </button>
            {!completed && (
              <button
                type="button"
                className={buttonClass()}
                onClick={() => {
                  if (!sections.some((s) => s.score > 0)) return setError("Enter the section scores first.");
                  if (!recommendation) return setError("Choose a recommendation first.");
                  setError("");
                  save({ status: "Completed", progress: 100 }, "Results recorded.", "Completed assessment");
                }}
              >
                Record results
              </button>
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
