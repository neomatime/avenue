"use client";

import { EmptyState, Input, MonthPicker, Select, Textarea, buttonClass } from "@avenue/ui";
import { Award, Briefcase, GraduationCap, Plus } from "lucide-react";
import { useState } from "react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { useDemo } from "@/features/demo-state";
import { DEMO_TODAY } from "@/lib/mock-data/opportunities";
import type { Certification, Education, Job } from "@/lib/mock-data/types";
import { duration, formatMonth } from "@/lib/profile";
import { certificationSchema, educationSchema, jobSchema } from "@/lib/validation/profile";
import { Card, ConfirmDialog, EditButton, FormDialog, ItemActions } from "./ui";

export const employmentTypeOptions = ["Full-time", "Part-time", "Contract", "Internship"];
const years = Array.from({ length: 50 }, (_, i) => String(2031 - i));

const newId = () => crypto.randomUUID();
/** Adds a new item or replaces the one with the same id. */
const upsert = <T extends { id: string }>(items: T[], item: T) => (items.some((i) => i.id === item.id) ? items.map((i) => (i.id === item.id ? item : i)) : [...items, item]);

type Lists = { jobs: Job; education: Education; certifications: Certification };

function useList<K extends keyof Lists>(key: K) {
  const { career, setCareer } = useDemo();
  const [editing, setEditing] = useState<string | null>(null);
  const [removing, setRemoving] = useState<{ id: string; name: string } | null>(null);
  const items = career[key] as Lists[K][];
  return {
    items,
    editing,
    setEditing,
    removing,
    setRemoving,
    save: (item: Lists[K]) => setCareer((c) => ({ ...c, [key]: upsert(c[key] as Lists[K][], item) })),
    remove: (id: string) => setCareer((c) => ({ ...c, [key]: (c[key] as Lists[K][]).filter((i) => i.id !== id) })),
  };
}

const addButton = (label: string, onClick: () => void) => (
  <button type="button" onClick={onClick} className={buttonClass()}>
    <Plus aria-hidden="true" className="size-4" /> {label}
  </button>
);

type MonthFieldProps<T extends FieldValues> = { control: Control<T>; name: Path<T>; label: string; required?: boolean; optional?: boolean; hint?: string };

function MonthField<T extends FieldValues>({ control, name, ...props }: MonthFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => <MonthPicker {...props} id={name} value={field.value as string} onChange={field.onChange} error={fieldState.error?.message} />}
    />
  );
}

export function ExperienceView() {
  const list = useList("jobs");
  const jobs = [...list.items].sort((a, b) => b.start.localeCompare(a.start));
  const editing = list.items.find((j) => j.id === list.editing);

  return (
    <>
      {jobs.length === 0 ? (
        <EmptyState icon={<Briefcase aria-hidden="true" />} title="No work experience yet" action={addButton("Add experience", () => list.setEditing("new"))}>
          Add the roles you have held. You can still apply without them.
        </EmptyState>
      ) : (
        <Card title="Experience" action={<EditButton text="Add" label="Add experience" onClick={() => list.setEditing("new")} />}>
          <ol className="stagger">
            {jobs.map((job) => (
              <li key={job.id} className="relative flex gap-3 border-l border-line pb-6 pl-6 last:pb-0">
                <span aria-hidden="true" className={`absolute -left-[7px] top-1.5 size-3.5 rounded-full border-2 ${job.end ? "border-line-strong bg-white" : "border-blue bg-blue"}`} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{job.role}</h3>
                  <p className="text-sm">
                    {job.employer} · {job.type}
                  </p>
                  <p className="text-sm text-muted">
                    {formatMonth(job.start)} – {formatMonth(job.end)} · {duration(job.start, job.end, DEMO_TODAY)}
                    {job.location && ` · ${job.location}`}
                  </p>
                  {job.description && <p className="mt-2 text-sm">{job.description}</p>}
                </div>
                <ItemActions name={`${job.role} at ${job.employer}`} onEdit={() => list.setEditing(job.id)} onRemove={() => list.setRemoving({ id: job.id, name: `${job.role} at ${job.employer}` })} />
              </li>
            ))}
          </ol>
        </Card>
      )}

      {list.editing && (
        <FormDialog
          title={editing ? "Edit experience" : "Add experience"}
          schema={jobSchema}
          values={{ role: editing?.role ?? "", employer: editing?.employer ?? "", location: editing?.location ?? "", type: editing?.type ?? "Full-time", start: editing?.start ?? "", end: editing?.end ?? "", description: editing?.description ?? "" }}
          done="Experience saved."
          onSave={(values) => list.save({ ...values, id: editing?.id ?? newId() })}
          onClose={() => list.setEditing(null)}
        >
          {({ register, control, formState: { errors } }) => (
            <>
              <Input {...register("role")} label="Job title" required error={errors.role?.message} />
              <Input {...register("employer")} label="Employer" required error={errors.employer?.message} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Select {...register("type")} label="Employment type" required error={errors.type?.message}>
                  {employmentTypeOptions.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </Select>
                <Input {...register("location")} label="Location" optional />
                <MonthField control={control} name="start" label="Start month" required />
                <MonthField control={control} name="end" label="End month" hint="Leave empty if you work here now." />
              </div>
              <Textarea {...register("description")} label="What you do or did" optional rows={4} error={errors.description?.message} />
            </>
          )}
        </FormDialog>
      )}
      {list.removing && <ConfirmDialog what={list.removing.name} done="Experience removed." onConfirm={() => list.remove(list.removing!.id)} onClose={() => list.setRemoving(null)} />}
    </>
  );
}

export function EducationView() {
  const list = useList("education");
  const editing = list.items.find((e) => e.id === list.editing);
  const yearOptions = (
    <>
      <option value="">Select year</option>
      {years.map((y) => (
        <option key={y}>{y}</option>
      ))}
    </>
  );

  return (
    <>
      {list.items.length === 0 ? (
        <EmptyState icon={<GraduationCap aria-hidden="true" />} title="No qualifications yet" action={addButton("Add qualification", () => list.setEditing("new"))}>
          Add your degrees, diplomas or school qualification.
        </EmptyState>
      ) : (
        <Card title="Education" action={<EditButton text="Add" label="Add qualification" onClick={() => list.setEditing("new")} />}>
          <ul className="stagger space-y-3">
            {list.items.map((item) => (
              <li key={item.id} className="lift flex items-start gap-4 rounded-lg border border-line p-4">
                <span className="chip flex size-11 shrink-0 items-center justify-center rounded-lg bg-ice-soft text-blue">
                  <GraduationCap aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{item.qualification}</h3>
                  <p className="text-sm">{item.institution}</p>
                  <p className="text-sm text-muted">{item.startYear ? `${item.startYear} – ${item.endYear}` : item.endYear}</p>
                </div>
                <ItemActions name={item.qualification} onEdit={() => list.setEditing(item.id)} onRemove={() => list.setRemoving({ id: item.id, name: item.qualification })} />
              </li>
            ))}
          </ul>
        </Card>
      )}

      {list.editing && (
        <FormDialog
          title={editing ? "Edit qualification" : "Add qualification"}
          schema={educationSchema}
          values={{ qualification: editing?.qualification ?? "", institution: editing?.institution ?? "", startYear: editing?.startYear ?? "", endYear: editing?.endYear ?? "" }}
          done="Qualification saved."
          onSave={(values) => list.save({ ...values, id: editing?.id ?? newId() })}
          onClose={() => list.setEditing(null)}
        >
          {({ register, formState: { errors } }) => (
            <>
              <Input {...register("qualification")} label="Qualification" required error={errors.qualification?.message} />
              <Input {...register("institution")} label="Institution" required error={errors.institution?.message} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Select {...register("startYear")} label="Start year" optional>
                  {yearOptions}
                </Select>
                <Select {...register("endYear")} label="Year completed" required error={errors.endYear?.message} hint="Or expected.">
                  {yearOptions}
                </Select>
              </div>
            </>
          )}
        </FormDialog>
      )}
      {list.removing && <ConfirmDialog what={list.removing.name} done="Qualification removed." onConfirm={() => list.remove(list.removing!.id)} onClose={() => list.setRemoving(null)} />}
    </>
  );
}

export function CertificationsView() {
  const list = useList("certifications");
  const editing = list.items.find((c) => c.id === list.editing);

  return (
    <>
      {list.items.length === 0 ? (
        <EmptyState icon={<Award aria-hidden="true" />} title="No certifications" action={addButton("Add certification", () => list.setEditing("new"))}>
          Certifications are optional. Not having any does not affect your profile strength or applications.
        </EmptyState>
      ) : (
        <Card title="Certifications" action={<EditButton text="Add" label="Add certification" onClick={() => list.setEditing("new")} />}>
          <p className="mb-3 text-sm text-muted">Optional. Add the professional certificates relevant to your applications.</p>
          <ul className="stagger grid gap-3 md:grid-cols-2">
            {list.items.map((item) => (
              <li key={item.id} className="lift flex flex-col gap-3 rounded-lg border border-line p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="chip flex size-11 items-center justify-center rounded-full bg-ice-soft text-blue">
                    <Award aria-hidden="true" className="size-5" />
                  </span>
                  <ItemActions name={item.name} onEdit={() => list.setEditing(item.id)} onRemove={() => list.setRemoving({ id: item.id, name: item.name })} />
                </div>
                <div>
                  <h3 className="font-semibold">{item.name}</h3>
                  <p className="text-sm">{item.issuer}</p>
                  <p className="text-sm text-muted">
                    Issued {formatMonth(item.issued)}
                    {item.expires ? ` · Expires ${formatMonth(item.expires)}` : " · No expiry"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {list.editing && (
        <FormDialog
          title={editing ? "Edit certification" : "Add certification"}
          schema={certificationSchema}
          values={{ name: editing?.name ?? "", issuer: editing?.issuer ?? "", issued: editing?.issued ?? "", expires: editing?.expires ?? "" }}
          done="Certification saved."
          onSave={(values) => list.save({ ...values, id: editing?.id ?? newId() })}
          onClose={() => list.setEditing(null)}
        >
          {({ register, control, formState: { errors } }) => (
            <>
              <Input {...register("name")} label="Certification name" required error={errors.name?.message} />
              <Input {...register("issuer")} label="Issuing organisation" required error={errors.issuer?.message} />
              <div className="grid gap-4 sm:grid-cols-2">
                <MonthField control={control} name="issued" label="Month issued" required />
                <MonthField control={control} name="expires" label="Expiry month" optional />
              </div>
            </>
          )}
        </FormDialog>
      )}
      {list.removing && <ConfirmDialog what={list.removing.name} done="Certification removed." onConfirm={() => list.remove(list.removing!.id)} onClose={() => list.setRemoving(null)} />}
    </>
  );
}
