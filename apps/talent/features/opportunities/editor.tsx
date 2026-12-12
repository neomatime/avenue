"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Briefcase, MapPin, Plus, Send, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Alert, Checkbox, DatePicker, Input, Select, Textarea, buttonClass, cn } from "@avenue/ui";
import { Stepper, Switch } from "@/components/ui/controls";
import { PageHeader, Panel, Status } from "@/components/ui/page";
import { formatDate, formatMoney } from "@/lib/format";
import { TODAY, addDays, baseQuestions, categories, departments, employmentTypes, locations, seniorities, workArrangements } from "@/lib/mock-data/seed";
import type { Opportunity, OpportunityStatus, Question } from "@/lib/mock-data/types";
import { newId, nextOpportunityRef, saveOpportunity } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";
import { lines, list, opportunitySchema } from "@/lib/validation/schemas";

type Values = z.input<typeof opportunitySchema>;

const steps = ["Opportunity details", "Job description", "Application form", "Preview & publish"];
const stepFields: (keyof Values)[][] = [
  ["title", "department", "category", "location", "employmentType", "workArrangement", "seniority", "salaryMin", "salaryMax", "vacancies", "closingDate"],
  ["description", "responsibilities", "qualifications", "experience", "benefits"],
  [],
  [],
];
const questionTypes: Question["type"][] = ["Short text", "Long text", "Yes / No", "Single choice", "Number", "File upload"];

const blank: Values = {
  title: "", department: "", category: "", location: "", employmentType: "Full-time", workArrangement: "Hybrid", seniority: "Intermediate",
  salaryMin: "", salaryMax: "", showSalary: true, vacancies: 1, closingDate: "", description: "", responsibilities: "", qualifications: "", experience: "", benefits: "",
};

export function OpportunityEditor() {
  const { db } = useStore();
  const editId = useSearchParams().get("edit");
  const editing = db.opportunities.find((o) => o.id === editId);
  // A different opportunity is a different form.
  return <EditorForm key={editing?.id ?? "new"} existing={editing} />;
}

// A function, not a component: Select reads its <option> children directly.
const options = (items: readonly string[], placeholder: string) => [
  <option key="" value="">
    {placeholder}
  </option>,
  ...items.map((item) => (
    <option key={item} value={item}>
      {item}
    </option>
  )),
];

function EditorForm({ existing }: { existing?: Opportunity }) {
  const { db, run, user } = useStore();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [questions, setQuestions] = useState<Question[]>(existing?.questions ?? baseQuestions);
  const [draft, setDraft] = useState({ label: "", type: "Short text" as Question["type"], required: false });
  const [mobile, setMobile] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(opportunitySchema),
    // Errors clear as you type; clearing them on blur would move the control being clicked.
    mode: "onChange",
    defaultValues: existing
      ? { ...existing, responsibilities: existing.responsibilities.join("\n"), qualifications: existing.qualifications.join("\n"), benefits: existing.benefits.join(", ") }
      : blank,
  });
  const { register, control, trigger, getValues, formState } = form;
  const errors = formState.errors;
  const values = useWatch({ control }) as Values;

  const build = (status: OpportunityStatus): Opportunity => {
    const v = getValues();
    return {
      id: existing?.id ?? newId("op"),
      ref: existing?.ref ?? nextOpportunityRef(db, v.department),
      title: v.title.trim() || "Untitled opportunity",
      department: v.department, category: v.category, location: v.location, employmentType: v.employmentType, workArrangement: v.workArrangement, seniority: v.seniority,
      salaryMin: Number(v.salaryMin) || 0,
      salaryMax: Number(v.salaryMax) || 0,
      showSalary: v.showSalary,
      vacancies: Number(v.vacancies) || 1,
      closingDate: v.closingDate,
      description: v.description,
      responsibilities: lines(v.responsibilities),
      qualifications: lines(v.qualifications),
      experience: v.experience,
      benefits: list(v.benefits),
      status,
      featured: status === "Published" && !!existing?.featured,
      createdAt: existing?.createdAt ?? TODAY,
      updatedAt: TODAY,
      ownerId: existing?.ownerId ?? user.id,
      managerId: existing?.managerId ?? db.users.find((u) => u.role === "hiring-manager" && u.department === v.department)?.id ?? user.id,
      questions,
    };
  };

  const save = (status: OpportunityStatus, message: string, to: string) => {
    const opportunity = build(status);
    run((s, actor) => saveOpportunity(s, actor, opportunity), message);
    router.push(to);
  };

  const saveDraft = () => {
    if (!getValues("title").trim()) {
      setStep(0);
      form.setError("title", { message: "A draft needs at least a title." }, { shouldFocus: true });
      return;
    }
    save(existing && existing.status !== "Archived" ? existing.status : "Draft", "Draft saved.", "/opportunities/drafts");
  };

  // Moving forward checks the steps you leave; moving back is always allowed.
  const go = async (next: number) => {
    for (let i = step; i < next; i++) {
      if (!(await trigger(stepFields[i], { shouldFocus: true }))) return setStep(i);
    }
    setStep(next);
    window.scrollTo({ top: 0 });
  };

  const publish = async () => {
    if (!(await trigger(undefined, { shouldFocus: true }))) return setStep(stepFields.findIndex((fields) => fields.some((f) => form.getFieldState(f).invalid)));
    if (values.closingDate <= TODAY) return setStep(0);
    const opportunity = build("Published");
    run((s, actor) => saveOpportunity(s, actor, opportunity), `${opportunity.title} published to the demonstration careers site.`);
    router.push(`/opportunities/${opportunity.id}`);
  };

  const move = (index: number, by: number) =>
    setQuestions((current) => {
      const next = [...current];
      [next[index], next[index + by]] = [next[index + by]!, next[index]!];
      return next;
    });

  const checks: [string, boolean][] = [
    ["Opportunity details", opportunitySchema.safeParse(values).success || stepFields[0]!.every((f) => String(values[f] ?? "").length > 0)],
    ["Job description", !!values.description && !!values.responsibilities && !!values.qualifications],
    ["Application form", questions.length > 0],
    ["Closing date is in the future", values.closingDate > TODAY],
  ];

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Opportunities", href: "/opportunities" }, { label: existing ? "Edit Opportunity" : "Create Opportunity" }]}
        title={existing ? "Edit Opportunity" : "Create Opportunity"}
        description="Add a job opportunity and publish it to AVENUE Careers."
        actions={
          <button type="button" onClick={saveDraft} className={buttonClass({ variant: "outline" })}>
            Save as Draft
          </button>
        }
      />
      <Stepper steps={steps} current={step} onSelect={go} />

      <form noValidate onSubmit={(event) => event.preventDefault()}>
        {step === 0 && (
          <Panel title="Opportunity details">
            <div className="grid gap-4 md:grid-cols-2">
              <Input label="Job title" required {...register("title")} error={errors.title?.message} className="md:col-span-2" />
              <Select label="Department" required {...register("department")} error={errors.department?.message}>
                {options(departments, "Choose a department")}
              </Select>
              <Select label="Category" required {...register("category")} error={errors.category?.message}>
                {options(categories, "Choose a category")}
              </Select>
              <Select label="Location" required {...register("location")} error={errors.location?.message}>
                {options(locations, "Choose a location")}
              </Select>
              <Select label="Employment type" required {...register("employmentType")} error={errors.employmentType?.message}>
                {options(employmentTypes, "Choose a type")}
              </Select>
              <Select label="Work arrangement" required {...register("workArrangement")} error={errors.workArrangement?.message}>
                {options(workArrangements, "Choose an arrangement")}
              </Select>
              <Select label="Level" required {...register("seniority")} error={errors.seniority?.message}>
                {options(seniorities, "Choose a level")}
              </Select>
              <Input label="Lowest salary (ZAR a year)" type="number" inputMode="numeric" required {...register("salaryMin")} error={errors.salaryMin?.message} />
              <Input label="Highest salary (ZAR a year)" type="number" inputMode="numeric" required {...register("salaryMax")} error={errors.salaryMax?.message} />
              <Input label="Number of vacancies" type="number" min={1} required {...register("vacancies")} error={errors.vacancies?.message} />
              <Controller
                control={control}
                name="closingDate"
                render={({ field }) => <DatePicker id="closingDate" label="Closing date" required value={field.value} onChange={field.onChange} min={addDays(TODAY, 1)} max={addDays(TODAY, 365)} error={errors.closingDate?.message} />}
              />
              <Checkbox {...register("showSalary")} className="md:col-span-2">
                Show the salary range on the public careers site
              </Checkbox>
            </div>
          </Panel>
        )}

        {step === 1 && (
          <Panel title="Job description">
            <div className="grid gap-4">
              <Textarea label="About the opportunity" required rows={4} {...register("description")} error={errors.description?.message} />
              <Textarea label="Responsibilities" required rows={4} hint="One per line." {...register("responsibilities")} error={errors.responsibilities?.message} />
              <Textarea label="Qualifications" required rows={3} hint="One per line." {...register("qualifications")} error={errors.qualifications?.message} />
              <Input label="Experience" required placeholder="e.g. 3 to 5 years" {...register("experience")} error={errors.experience?.message} />
              <Input label="Benefits" optional hint="Separate with commas." {...register("benefits")} />
            </div>
          </Panel>
        )}

        {step === 2 && (
          <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
            <Panel title="Application form and screening questions">
              <p className="mb-3 text-sm text-muted">Candidates always give their name, contact details and CV. These questions come after that.</p>
              <ul className="space-y-2">
                {questions.map((question, i) => (
                  <li key={question.id} className="flex flex-wrap items-center gap-3 rounded-md border border-line px-3 py-2">
                    <span className="min-w-52 flex-1 text-sm">
                      <span className="block font-medium">{question.label}</span>
                      <span className="block text-xs text-muted">{question.type}</span>
                    </span>
                    <span className="w-32">
                      <Switch label={`Required: ${question.label}`.slice(0, 80)} checked={question.required} onChange={(required) => setQuestions((c) => c.map((q) => (q.id === question.id ? { ...q, required } : q)))} />
                    </span>
                    <span className="flex gap-1">
                      {(
                        [
                          ["Move up", ArrowUp, () => move(i, -1), i === 0],
                          ["Move down", ArrowDown, () => move(i, 1), i === questions.length - 1],
                          ["Remove", Trash2, () => setQuestions((c) => c.filter((q) => q.id !== question.id)), false],
                        ] as const
                      ).map(([label, Icon, onClick, disabled]) => (
                        <button key={label} type="button" aria-label={`${label}: ${question.label}`} disabled={disabled} onClick={onClick} className="inline-flex size-9 items-center justify-center rounded-md border border-line hover:bg-ice-soft disabled:opacity-40">
                          <Icon aria-hidden="true" className="size-4" />
                        </button>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
              {!questions.length && <p className="text-sm text-muted">No screening questions.</p>}
            </Panel>
            <Panel title="Add a question">
              <div className="space-y-3">
                <Input label="Question" value={draft.label} onChange={(event) => setDraft({ ...draft, label: event.target.value })} />
                <Select label="Answer type" value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value as Question["type"] })}>
                  {questionTypes.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </Select>
                <Checkbox checked={draft.required} onChange={(event) => setDraft({ ...draft, required: event.target.checked })}>
                  Mandatory
                </Checkbox>
                <button
                  type="button"
                  disabled={!draft.label.trim()}
                  onClick={() => {
                    setQuestions((c) => [...c, { id: newId("q"), ...draft, label: draft.label.trim() }]);
                    setDraft({ label: "", type: "Short text", required: false });
                  }}
                  className={buttonClass({ variant: "outline", className: "w-full" })}
                >
                  <Plus aria-hidden="true" className="size-4" /> Add question
                </button>
              </div>
            </Panel>
          </div>
        )}

        {step === 3 && (
          <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
            <Panel
              title="Careers site preview"
              action={
                <span role="group" aria-label="Preview size" className="flex gap-1">
                  {["Desktop", "Mobile"].map((label) => (
                    <button key={label} type="button" aria-pressed={mobile === (label === "Mobile")} onClick={() => setMobile(label === "Mobile")} className={cn("min-h-9 rounded-md border px-3 text-sm", mobile === (label === "Mobile") ? "border-navy bg-navy text-white" : "border-line")}>
                      {label}
                    </button>
                  ))}
                </span>
              }
            >
              <div className={cn("mx-auto overflow-hidden rounded-lg border border-line bg-white transition-[max-width] duration-300", mobile ? "max-w-[22rem]" : "max-w-full")}>
                <div className="flex items-center justify-between border-b border-line px-5 py-3 text-xs">
                  <span className="font-bold tracking-[0.2em] text-navy">AVENUE | CAREERS</span>
                  {!mobile && <span className="text-muted">Opportunities · Life at {db.portal.name} · Help Centre</span>}
                </div>
                <div className="bg-ice-soft px-5 py-5">
                  <p className="text-xs text-muted">Careers / {values.department || "Department"}</p>
                  <p className="mt-1 text-3xl font-light text-navy">{values.title || "Job title"}</p>
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin aria-hidden="true" className="size-4" /> {values.location || "Location"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase aria-hidden="true" className="size-4" /> {values.employmentType} · {values.workArrangement}
                    </span>
                  </p>
                </div>
                <div className="space-y-4 px-5 py-4 text-sm">
                  <p>{values.description || "The description appears here."}</p>
                  {(
                    [
                      ["Key responsibilities", lines(values.responsibilities)],
                      ["What you’ll bring", [...lines(values.qualifications), values.experience && `Experience: ${values.experience}`].filter(Boolean)],
                      ["What we offer", list(values.benefits)],
                    ] as [string, string[]][]
                  ).map(
                    ([heading, items]) =>
                      items.length > 0 && (
                        <div key={heading}>
                          <p className="font-semibold text-navy">{heading}</p>
                          <ul className="mt-1 list-disc pl-5">
                            {items.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      ),
                  )}
                  {values.showSalary && db.portal.showSalaries && Number(values.salaryMin) > 0 && (
                    <p>
                      <span className="font-semibold text-navy">Salary:</span> {formatMoney(Number(values.salaryMin))} to {formatMoney(Number(values.salaryMax))} a year
                    </p>
                  )}
                  <p className="text-muted">Closes {values.closingDate ? formatDate(values.closingDate) : "on a date you choose"}</p>
                  <p className="font-semibold text-navy">Application questions</p>
                  <ol className="list-decimal pl-5">
                    {questions.map((q) => (
                      <li key={q.id}>
                        {q.label}
                        {q.required && " *"}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </Panel>
            <Panel title="Publishing checklist" action={existing && <Status value={existing.status} />}>
              <ul className="space-y-2 text-sm">
                {checks.map(([label, done]) => (
                  <li key={label} className="flex items-center justify-between gap-2">
                    {label}
                    <Status value={done ? "Completed" : "Pending"} />
                  </li>
                ))}
              </ul>
              {values.closingDate && values.closingDate <= TODAY && (
                <Alert tone="danger" className="mt-3">
                  Choose a closing date after today.
                </Alert>
              )}
              <button type="button" onClick={publish} className={buttonClass({ className: "mt-4 w-full" })}>
                <Send aria-hidden="true" className="size-4" /> Publish Opportunity
              </button>
              <button type="button" onClick={() => save("In Review", "Sent for review.", "/opportunities")} disabled={!checks.every(([, done]) => done)} className={buttonClass({ variant: "outline", className: "mt-2 w-full" })}>
                Send for review
              </button>
              <p className="mt-3 text-xs text-muted">Publishing is simulated. Nothing is posted to a live website.</p>
            </Panel>
          </div>
        )}
      </form>

      <div className="mt-4 flex justify-between gap-2">
        <button type="button" onClick={() => (step ? setStep(step - 1) : router.push("/opportunities"))} className={buttonClass({ variant: "outline" })}>
          <ArrowLeft aria-hidden="true" className="size-4" /> {step ? "Back" : "Cancel"}
        </button>
        {step < steps.length - 1 && (
          <button type="button" onClick={() => go(step + 1)} className={buttonClass()}>
            Continue <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
    </>
  );
}
