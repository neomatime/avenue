"use client";

import { Checkbox, Overlay, Spinner, buttonClass } from "@avenue/ui";
import { ArrowLeft, ArrowRight, CircleCheck, CircleHelp, FileText, Layers, Pencil, Save, User } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { CodeForm } from "@/features/candidate-auth/code-form";
import { formatSize } from "@/lib/format";
import type { Category } from "@/lib/mock-data/types";
import type { Experience, Personal } from "@/lib/validation/application";

function Panel({ icon, title, onEdit, children }: { icon: ReactNode; title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex gap-4 rounded-lg border border-line bg-white p-5">
      <span aria-hidden="true" className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-ice-soft text-blue sm:flex">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg">{title}</h3>
          <button type="button" onClick={onEdit} aria-label={`Edit ${title}`} className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-blue">
            <Pencil aria-hidden="true" className="size-4" /> Edit
          </button>
        </div>
        {children}
      </div>
    </section>
  );
}

function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl className="mt-2 grid gap-3 text-sm sm:grid-cols-2">
      {items.map(([term, value]) => (
        <div key={term}>
          <dt className="text-xs text-muted">{term}</dt>
          <dd className="break-words font-medium">{value || "Not provided"}</dd>
        </div>
      ))}
    </dl>
  );
}

type Props = {
  personal: Personal;
  experience: Experience;
  category: Category;
  verified: boolean;
  busy: boolean;
  onEdit: (step: number) => void;
  onSave: () => void;
  onVerified: () => void;
  onSubmit: () => void;
};

export function ReviewStep({ personal, experience, category, verified, busy, onEdit, onSave, onVerified, onSubmit }: Props) {
  const [accepted, setAccepted] = useState(false);
  const [future, setFuture] = useState(false);
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);

  const submit = () => {
    if (!accepted) return setError("Acknowledge the privacy notice to submit your application.");
    if (!verified) return setVerifying(true);
    onSubmit();
  };

  const files = [...(experience.cv ? [experience.cv] : []), ...experience.documents];

  return (
    <div>
      <h2 className="text-3xl">Review your application</h2>
      <p className="mb-4 text-sm text-muted">Please review your information below before submitting.</p>
      <div className="space-y-3">
        <Panel icon={<User />} title="Personal Information" onEdit={() => onEdit(0)}>
          <Facts
            items={[
              ["Full name", `${personal.firstName} ${personal.lastName}`],
              ["Email", personal.email],
              ["Phone", personal.phone],
              ["Location", `${personal.city}, ${personal.province}, ${personal.country}`],
              ["LinkedIn", personal.linkedin],
              ["Portfolio or website", personal.portfolio],
            ]}
          />
        </Panel>
        <Panel icon={<Layers />} title="Experience & Qualifications" onEdit={() => onEdit(1)}>
          <Facts
            items={[
              ["Highest qualification", experience.qualification],
              ["Relevant experience", experience.years],
              ["Current role", [experience.role, experience.employer].filter(Boolean).join(" at ")],
              ["Previous role", [experience.previousRole, experience.previousEmployer].filter(Boolean).join(" at ")],
            ]}
          />
        </Panel>
        <Panel icon={<CircleHelp />} title="Screening Questions" onEdit={() => onEdit(1)}>
          <Facts
            items={[
              ...category.screening.map((q): [string, string] => [q.question, experience.answers[q.id] ?? ""]),
              ["Authorised to work in South Africa", experience.workAuthorised],
              ["Notice period", experience.notice],
              ["Salary expectation", experience.salaryExpectation],
            ]}
          />
        </Panel>
        <Panel icon={<FileText />} title="Documents" onEdit={() => onEdit(1)}>
          <ul className="mt-2 divide-y divide-line text-sm">
            {files.map((file) => (
              <li key={file.name} className="flex flex-wrap items-center gap-3 py-2">
                <span className="min-w-0 flex-1 truncate">{file.name}</span>
                <span className="text-muted">{formatSize(file.size)}</span>
                <span className="inline-flex items-center gap-1 text-success">
                  <CircleCheck aria-hidden="true" className="size-4" /> Added
                </span>
              </li>
            ))}
          </ul>
          {experience.coverLetter && <p className="mt-2 whitespace-pre-wrap break-words text-sm">{experience.coverLetter}</p>}
        </Panel>
      </div>

      <fieldset className="mt-4 space-y-3 rounded-lg border border-line bg-white p-5">
        <legend className="sr-only">Declaration and privacy</legend>
        <p aria-hidden="true" className="eyebrow">Declaration &amp; privacy</p>
        <Checkbox
          name="privacy"
          checked={accepted}
          required
          error={error}
          onChange={(e) => {
            setAccepted(e.target.checked);
            setError("");
          }}
        >
          I confirm that the information in this application is accurate and complete, and I have read the{" "}
          <Link href="/help/privacy-notice" target="_blank" className="text-blue underline">
            Privacy Notice
          </Link>{" "}
          that explains how my personal information is processed for this application. *
        </Checkbox>
        <Checkbox name="future" checked={future} onChange={(e) => setFuture(e.target.checked)}>
          I consent to be considered for future opportunities at HIMARK that may suit my skills and experience (for up to 12 months).
        </Checkbox>
      </fieldset>

      <div className="mt-5 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-between">
        <button type="button" onClick={() => onEdit(1)} className={buttonClass({ variant: "outline" })}>
          <ArrowLeft aria-hidden="true" className="size-4" /> Back
        </button>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={onSave} className={buttonClass({ variant: "outline" })}>
            <Save aria-hidden="true" className="size-4" /> Save & Exit
          </button>
          <button type="button" onClick={submit} disabled={busy} className={buttonClass()}>
            {busy ? (
              <Spinner label="Submitting application" />
            ) : (
              <>
                Submit Application <ArrowRight aria-hidden="true" className="size-4" />
              </>
            )}
          </button>
        </div>
      </div>

      <Overlay open={verifying} onOpenChange={setVerifying} title="Verify your email" description={`Confirm ${personal.email} before your application is submitted.`}>
        <CodeForm
          submitLabel="Verify and submit"
          onVerified={() => {
            setVerifying(false);
            onVerified();
            onSubmit();
          }}
        />
      </Overlay>
    </div>
  );
}
