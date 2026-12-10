"use client";

import { Input, Select, Textarea, buttonClass } from "@avenue/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Save, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { FileDrop } from "@/components/forms/file-drop";
import type { Category } from "@/lib/mock-data/types";
import { experienceSchema, type Experience } from "@/lib/validation/application";

const qualifications = ["National Senior Certificate (Matric)", "Higher Certificate", "Diploma", "Bachelor’s degree", "Honours degree", "Master’s degree", "Doctorate"];
const years = ["Less than 1 year", "1–2 years", "3–5 years", "6–9 years", "10 years or more"];
const notice = ["Immediately", "2 weeks", "1 month", "2 months", "3 months"];

function Group({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-line py-6 md:grid-cols-[13rem_minmax(0,1fr)]">
      <div>
        <h2 className="text-xl">{title}</h2>
        <p className="mt-1 text-sm text-muted">{text}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

type Props = { role: string; category: Category; defaults?: Experience; onBack: (values: Experience) => void; onSave: (values: Experience) => void; onNext: (values: Experience) => void };

export function ExperienceStep({ role, category, defaults, onBack, onSave, onNext }: Props) {
  const {
    register,
    control,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<Experience>({
    resolver: zodResolver(experienceSchema),
    defaultValues: defaults ?? {
      cv: null,
      qualification: "",
      years: "",
      employer: "",
      role: "",
      previousEmployer: "",
      previousRole: "",
      answers: Object.fromEntries(category.screening.map((q) => [q.id, ""])),
      workAuthorised: "",
      notice: "",
      salaryExpectation: "",
      documents: [],
      coverLetter: "",
    },
  });
  const field = (name: "qualification" | "years" | "employer" | "role" | "previousEmployer" | "previousRole" | "workAuthorised" | "notice" | "salaryExpectation" | "coverLetter") => ({
    ...register(name),
    error: errors[name]?.message,
  });
  const yesNo = (
    <>
      <option value="">Select an option</option>
      <option>Yes</option>
      <option>No</option>
    </>
  );

  return (
    <form method="post" noValidate onSubmit={handleSubmit(onNext)}>
      <div className="grid gap-4 pb-6 md:grid-cols-2">
        <div className="rounded-lg border border-line bg-white p-5">
          <h2 className="text-xl">
            Upload your CV <span aria-hidden="true" className="text-blue">*</span>
          </h2>
          <p className="mb-3 text-sm text-muted">Get started by adding your CV.</p>
          <Controller
            control={control}
            name="cv"
            render={({ field: cv }) => <FileDrop id="cv" label="Drag and drop your CV here" files={cv.value ? [cv.value] : []} onChange={(files) => cv.onChange(files[0] ?? null)} error={errors.cv?.message} />}
          />
        </div>
        <div className="rounded-lg bg-ice-soft p-5">
          <Sparkles aria-hidden="true" className="size-6 text-blue" />
          <h2 className="mt-2 text-xl">CV extraction — coming later</h2>
          <p className="mt-2 text-sm">A future release may prefill details from your CV for you to check. It is not available in this demonstration, so please complete the fields yourself. Your file is not read.</p>
        </div>
      </div>

      <Group title="Experience & Qualifications" text="Help us understand your background and how it aligns with this role.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select {...field("qualification")} label="Highest qualification" required>
            <option value="">Select your highest qualification</option>
            {qualifications.map((q) => (
              <option key={q}>{q}</option>
            ))}
          </Select>
          <Select {...field("years")} label="Relevant years of experience" required>
            <option value="">Select years of experience</option>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </Select>
          <Input {...field("employer")} label="Current employer" optional placeholder="Enter your current employer" />
          <Input {...field("role")} label="Current role/title" optional placeholder="Enter your current role or title" />
          <Input {...field("previousEmployer")} label="Previous employer" optional placeholder="Enter your previous employer" />
          <Input {...field("previousRole")} label="Previous role/title" optional placeholder="Enter your previous role or title" />
        </div>
      </Group>

      <Group title="Role-specific questions" text={`Help us assess your fit for the ${role} role. These questions are quick to answer.`}>
        <div className="divide-y divide-line">
          {category.screening.map((q) => (
            <Select key={q.id} {...register(`answers.${q.id}`)} label={q.question} hint={q.hint} required error={errors.answers?.[q.id]?.message} className="py-3 first:pt-0">
              {yesNo}
            </Select>
          ))}
        </div>
        <div className="mt-3 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
          <Select {...field("workAuthorised")} label="Are you legally authorised to work in South Africa?" required>
            {yesNo}
          </Select>
          <Select {...field("notice")} label="What is your notice period?" required>
            <option value="">Select an option</option>
            {notice.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </Select>
          <Input {...field("salaryExpectation")} label="Salary expectation (annual, cost to company)" optional placeholder="e.g. R650 000" />
        </div>
      </Group>

      <Group title="Additional documents" text="Share any relevant certificates or supporting files, such as transcripts or professional certifications.">
        <Controller control={control} name="documents" render={({ field: docs }) => <FileDrop id="documents" multiple label="Upload supporting documents (optional)" files={docs.value} onChange={docs.onChange} />} />
        <Textarea {...field("coverLetter")} label="Cover letter" optional rows={5} className="mt-4" />
      </Group>

      <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-between">
        <button type="button" onClick={() => onBack(getValues())} className={buttonClass({ variant: "outline" })}>
          <ArrowLeft aria-hidden="true" className="size-4" /> Back
        </button>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={() => onSave(getValues())} className={buttonClass({ variant: "outline" })}>
            <Save aria-hidden="true" className="size-4" /> Save & Exit
          </button>
          <button type="submit" className={buttonClass()}>
            Continue <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </form>
  );
}
