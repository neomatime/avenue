"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Input, Select, Textarea, buttonClass } from "@avenue/ui";
import { Panel } from "@/components/ui/page";
import { TODAY, addDays, locations } from "@/lib/mock-data/seed";
import { sources, type Candidate, type Source } from "@/lib/mock-data/types";
import { fullName, newId, nextCandidateRef, saveCandidate } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";
import { candidateSchema, list } from "@/lib/validation/schemas";

type Values = z.input<typeof candidateSchema>;

/** Used to add a candidate and to edit one. */
export function CandidateForm({ existing, onDone, onCancel }: { existing?: Candidate; onDone: (id: string) => void; onCancel?: () => void }) {
  const { db, run } = useStore();
  const router = useRouter();
  const [files, setFiles] = useState<string[]>([]);
  const form = useForm<Values>({
    resolver: zodResolver(candidateSchema),
    defaultValues: existing
      ? { ...existing, skills: existing.skills.join(", ") }
      : { firstName: "", lastName: "", email: "", phone: "", location: "", currentRole: "", employer: "", experienceYears: "", qualification: "", source: "AVENUE Careers", skills: "", summary: "" },
  });
  const errors = form.formState.errors;
  const duplicate = (email: string) => db.candidates.find((c) => c.email.toLowerCase() === email.trim().toLowerCase() && c.id !== existing?.id);

  const submit = form.handleSubmit((values) => {
    const other = duplicate(values.email);
    if (other) return form.setError("email", { message: `Already used by ${fullName(other)}.` }, { shouldFocus: true });
    const v = candidateSchema.parse(values);
    const base: Candidate = existing ?? {
      id: newId("c"),
      ref: nextCandidateRef(db),
      addedAt: TODAY,
      lastActivity: TODAY,
      employment: [],
      education: [],
      certifications: [],
      documents: [],
      availability: "Not stated",
      salaryExpectation: 0,
      inTalentPool: false,
      segment: "",
      consent: { status: "Granted", expires: addDays(TODAY, 365) },
      archived: false,
      activity: [],
      firstName: "", lastName: "", email: "", phone: "", location: "", currentRole: "", employer: "", experienceYears: 0, qualification: "", source: "Other", summary: "", skills: [],
    };
    const candidate: Candidate = {
      ...base,
      ...v,
      source: v.source as Source,
      skills: list(v.skills),
      // Only file names are kept: no file is read or uploaded.
      documents: [...base.documents, ...files.map((name) => ({ name, kind: "Document", size: "Not uploaded", at: TODAY }))],
    };
    run((s, actor) => saveCandidate(s, actor, candidate), existing ? "Candidate updated." : `${fullName(candidate)} added.`);
    onDone(candidate.id);
  });

  const grid = "grid gap-4 sm:grid-cols-2";
  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      <Panel title="Personal and contact details">
        <div className={grid}>
          <Input label="First name" required autoComplete="off" {...form.register("firstName")} error={errors.firstName?.message} />
          <Input label="Last name" required autoComplete="off" {...form.register("lastName")} error={errors.lastName?.message} />
          <Input label="Email address" type="email" required autoComplete="off" {...form.register("email")} error={errors.email?.message} />
          <Input label="Phone number" type="tel" required autoComplete="off" {...form.register("phone")} error={errors.phone?.message} />
          <Select label="Location" required {...form.register("location")} error={errors.location?.message}>
            <option value="">Choose a location</option>
            {locations.map((location) => (
              <option key={location}>{location}</option>
            ))}
          </Select>
          <Select label="Source" required {...form.register("source")} error={errors.source?.message}>
            {sources.map((source) => (
              <option key={source}>{source}</option>
            ))}
          </Select>
        </div>
      </Panel>
      <Panel title="Experience and qualifications">
        <div className={grid}>
          <Input label="Current or most recent role" required {...form.register("currentRole")} error={errors.currentRole?.message} />
          <Input label="Employer" optional {...form.register("employer")} />
          <Input label="Years of experience" type="number" min={0} required {...form.register("experienceYears")} error={errors.experienceYears?.message} />
          <Input label="Highest qualification" required {...form.register("qualification")} error={errors.qualification?.message} />
          <Input label="Skills" optional hint="Separate with commas." className="sm:col-span-2" {...form.register("skills")} />
          <Textarea label="Professional summary" optional rows={3} className="sm:col-span-2" {...form.register("summary")} error={errors.summary?.message} />
        </div>
      </Panel>
      <Panel title="Documents">
        <label className="block text-sm font-medium" htmlFor="candidate-files">
          Add documents <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="candidate-files"
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.jpg,.png"
          onChange={(event) => setFiles([...(event.target.files ?? [])].map((f) => f.name))}
          className="mt-1.5 block w-full text-sm file:mr-3 file:min-h-10 file:cursor-pointer file:rounded-md file:border file:border-line-strong file:bg-white file:px-4 file:font-medium"
        />
        <Alert className="mt-3">Demonstration only: files are not read, uploaded or stored. Only their names appear on the profile.</Alert>
      </Panel>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel ?? (() => router.back())} className={buttonClass({ variant: "outline" })}>
          Cancel
        </button>
        <button type="submit" className={buttonClass()}>
          {existing ? "Save changes" : "Save Candidate"}
        </button>
      </div>
    </form>
  );
}
