"use client";

import { Checkbox, Input, Select, Textarea, buttonClass } from "@avenue/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, Globe, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { provinces } from "@/features/applications/personal-step";
import { LinkedInMark } from "@/features/candidate-auth/social-sign-in";
import { useDemo } from "@/features/demo-state";
import { locations } from "@/lib/mock-data/opportunities";
import type { Skill, SkillGroup } from "@/lib/mock-data/types";
import { currentJob, type ProfileView } from "@/lib/profile";
import { detailsSchema, keyDetailsSchema, linkedinSchema, preferencesSchema, skillSchema, summarySchema, toWebUrl, websiteSchema } from "@/lib/validation/profile";
import { employmentTypeOptions } from "./history-views";
import { Card, ConfirmDialog, EditButton, FormDialog, useNotify } from "./ui";

const availabilityOptions = ["Immediately", "Two weeks’ notice", "One month’s notice", "Two months’ notice", "Three months’ notice", "Not currently available"];
const arrangements = ["On-site", "Hybrid", "Remote"];
const years = ["Less than 1 year", "1 year", "2 years", "3 years", "4 years", "5 years", "6–9 years", "10 years or more"];
const countries = ["South Africa", "Botswana", "Eswatini", "Lesotho", "Namibia", "Zimbabwe", "Other"];

const options = (values: string[]) => values.map((v) => <option key={v}>{v}</option>);

export function DetailsDialog({ onClose }: { onClose: () => void }) {
  const { profile, setProfile } = useDemo();
  const { firstName, lastName, phone, country, province, city } = profile;
  return (
    <FormDialog
      title="Edit profile"
      description="Your name and contact details."
      schema={detailsSchema}
      values={{ firstName, lastName, phone, country, province, city }}
      done="Profile saved."
      onSave={(values) => setProfile((p) => ({ ...p, ...values }))}
      onClose={onClose}
    >
      {({ register, formState: { errors } }) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input {...register("firstName")} label="First name" required error={errors.firstName?.message} />
            <Input {...register("lastName")} label="Last name" required error={errors.lastName?.message} />
          </div>
          <Input name="email" value={profile.email} readOnly label="Email address" type="email" hint="Changing your email will need verification." />
          <Input {...register("phone")} label="Contact number" type="tel" required error={errors.phone?.message} />
          <Select {...register("country")} label="Country/Region" required error={errors.country?.message}>
            {options(countries)}
          </Select>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select {...register("province")} label="Province" required error={errors.province?.message}>
              {options(provinces)}
            </Select>
            <Input {...register("city")} label="City" required error={errors.city?.message} />
          </div>
        </>
      )}
    </FormDialog>
  );
}

export function OverviewView({ open }: { open: (view: ProfileView) => void }) {
  const { profile, career, setCareer } = useDemo();
  const [editing, setEditing] = useState<"summary" | "details" | null>(null);
  const job = currentJob(career);
  const { preferences } = career;
  const columns = [
    [
      ["Current Role", job?.role],
      ["Employment Type", preferences.employmentType],
    ],
    [
      ["Company", job?.employer],
      ["Location", [profile.city, profile.country].filter(Boolean).join(", ")],
    ],
    [
      ["Years of Experience", career.yearsExperience],
      ["Availability", preferences.availability],
    ],
  ];
  const shown = career.skills.slice(0, 8);

  return (
    <>
      <Card title="About" action={<EditButton label="Edit about" onClick={() => setEditing("summary")} />}>
        <p className={career.summary ? "text-sm leading-relaxed" : "text-sm text-muted"}>{career.summary || "Add a short professional summary to introduce yourself."}</p>
      </Card>

      <Card title="Key Details" action={<EditButton label="Edit key details" onClick={() => setEditing("details")} />}>
        <div className="grid gap-4 sm:grid-cols-3 sm:gap-0">
          {columns.map((column, i) => (
            <dl key={i} className="space-y-4 sm:border-l sm:border-line sm:px-4 sm:first:border-0 sm:first:pl-0">
              {column.map(([term, value]) => (
                <div key={term}>
                  <dt className="text-sm text-muted">{term}</dt>
                  <dd className={term === "Availability" && value ? "mt-0.5 inline-block rounded-md bg-success-soft px-2.5 py-1 text-sm font-semibold text-success" : "text-sm font-semibold"}>
                    {value || "Not set"}
                  </dd>
                </div>
              ))}
            </dl>
          ))}
        </div>
      </Card>

      <Card title="Skills" action={<EditButton label="Edit skills" onClick={() => open("skills")} />}>
        {shown.length === 0 ? (
          <p className="text-sm text-muted">No skills added yet.</p>
        ) : (
          <ul className="flex flex-wrap gap-2.5">
            {shown.map((skill) => (
              <li key={skill.id} className="rounded-md bg-ice-soft px-3 py-1.5 text-sm">
                {skill.name}
              </li>
            ))}
            {career.skills.length > shown.length && (
              <li>
                <button type="button" onClick={() => open("skills")} className="rounded-md bg-ice px-3 py-1.5 text-sm font-semibold text-blue">
                  +{career.skills.length - shown.length} more
                </button>
              </li>
            )}
          </ul>
        )}
      </Card>

      {editing === "summary" && (
        <FormDialog title="Professional summary" schema={summarySchema} values={{ summary: career.summary }} done="Summary saved." onSave={({ summary }) => setCareer((c) => ({ ...c, summary }))} onClose={() => setEditing(null)}>
          {({ register, formState: { errors } }) => <Textarea {...register("summary")} label="About you" rows={7} hint="Up to 800 characters." error={errors.summary?.message} />}
        </FormDialog>
      )}
      {editing === "details" && (
        <FormDialog
          title="Key details"
          description="Your current role and company come from your Experience."
          schema={keyDetailsSchema}
          values={{ yearsExperience: career.yearsExperience, employmentType: preferences.employmentType, availability: preferences.availability }}
          done="Details saved."
          onSave={({ yearsExperience, employmentType, availability }) => setCareer((c) => ({ ...c, yearsExperience, preferences: { ...c.preferences, employmentType, availability } }))}
          onClose={() => setEditing(null)}
        >
          {({ register }) => (
            <>
              <Select {...register("yearsExperience")} label="Years of experience">
                <option value="">Not set</option>
                {options(years)}
              </Select>
              <Select {...register("employmentType")} label="Employment type">
                <option value="">Not set</option>
                {options(employmentTypeOptions)}
              </Select>
              <Select {...register("availability")} label="Availability">
                <option value="">Not set</option>
                {options(availabilityOptions)}
              </Select>
            </>
          )}
        </FormDialog>
      )}
    </>
  );
}

export function SkillsView() {
  const { career, setCareer } = useDemo();
  const notify = useNotify();
  const [editing, setEditing] = useState<Skill | null>(null);
  const exists = (name: string, id?: string) => career.skills.some((s) => s.id !== id && s.name.toLowerCase() === name.toLowerCase());
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(skillSchema), defaultValues: { name: "", group: "Technical" as SkillGroup } });

  const add = handleSubmit((values) => {
    if (exists(values.name)) return setError("name", { message: "That skill is already listed." });
    setCareer((c) => ({ ...c, skills: [...c.skills, { ...values, id: crypto.randomUUID() }] }));
    reset({ name: "", group: values.group });
    notify(`${values.name} added.`);
  });

  return (
    <>
      <Card title="Skills">
        <form method="post" noValidate onSubmit={add} className="flex flex-wrap items-start gap-3">
          <Input {...register("name")} id="new-skill" label="Add a skill" placeholder="e.g. Scenario planning" error={errors.name?.message} className="min-w-48 flex-1" />
          <Select {...register("group")} id="new-skill-group" label="Type" className="w-44">
            {options(["Technical", "Professional"])}
          </Select>
          <button type="submit" className={buttonClass({ className: "mt-[1.65rem]" })}>
            <Plus aria-hidden="true" className="size-4" /> Add
          </button>
        </form>

        {(["Technical", "Professional"] as const).map((group) => {
          const skills = career.skills.filter((s) => s.group === group);
          return (
            <div key={group} className="mt-6 border-t border-line pt-4">
              <h3 className="eyebrow mb-3">
                {group} ({skills.length})
              </h3>
              {skills.length === 0 ? (
                <p className="text-sm text-muted">No {group.toLowerCase()} skills yet.</p>
              ) : (
                <ul className="flex flex-wrap gap-2.5">
                  {skills.map((skill) => (
                    <li key={skill.id} className="flex items-center rounded-md bg-ice-soft text-sm transition-colors hover:bg-ice">
                      <button type="button" onClick={() => setEditing(skill)} aria-label={`Edit ${skill.name}`} className="min-h-10 pl-3 pr-1">
                        {skill.name}
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${skill.name}`}
                        onClick={() => {
                          setCareer((c) => ({ ...c, skills: c.skills.filter((s) => s.id !== skill.id) }));
                          notify(`${skill.name} removed.`);
                        }}
                        className="inline-flex size-10 items-center justify-center"
                      >
                        <X aria-hidden="true" className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </Card>

      {editing && (
        <FormDialog
          title="Edit skill"
          schema={skillSchema.refine((v) => !exists(v.name, editing.id), { path: ["name"], message: "That skill is already listed." })}
          values={{ name: editing.name, group: editing.group }}
          done="Skill saved."
          onSave={(values) => setCareer((c) => ({ ...c, skills: c.skills.map((s) => (s.id === editing.id ? { ...s, ...values } : s)) }))}
          onClose={() => setEditing(null)}
        >
          {({ register: field, formState }) => (
            <>
              <Input {...field("name")} label="Skill" required error={formState.errors.name?.message} />
              <Select {...field("group")} label="Type">
                {options(["Technical", "Professional"])}
              </Select>
            </>
          )}
        </FormDialog>
      )}
    </>
  );
}

const links = {
  linkedin: { name: "LinkedIn", schema: linkedinSchema, placeholder: "linkedin.com/in/your-name", text: "Give the hiring team more context about your experience." },
  portfolio: { name: "Professional website", schema: websiteSchema, placeholder: "your-website.example", text: "A personal or professional site relevant to your applications." },
};
export type LinkKey = keyof typeof links;

/** Add, edit and remove one saved address. No account is connected and nothing is fetched from it. */
export function useLink(key: LinkKey) {
  const { profile, setProfile } = useDemo();
  const [mode, setMode] = useState<"edit" | "remove" | null>(null);
  const { name, schema, placeholder } = links[key];
  const url = profile[key];
  const dialog =
    mode === "edit" ? (
      <FormDialog
        title={`${url ? "Edit" : "Add"} ${name}`}
        description="Only the address is saved. No account is connected."
        schema={schema}
        values={{ url }}
        done={`${name} saved.`}
        onSave={(values) => setProfile((p) => ({ ...p, [key]: toWebUrl(values.url) }))}
        onClose={() => setMode(null)}
      >
        {({ register, formState: { errors } }) => <Input {...register("url")} label={`${name} address`} inputMode="url" placeholder={placeholder} required error={errors.url?.message} />}
      </FormDialog>
    ) : mode === "remove" ? (
      <ConfirmDialog what={`Your ${name} address`} done={`${name} removed.`} onConfirm={() => setProfile((p) => ({ ...p, [key]: "" }))} onClose={() => setMode(null)} />
    ) : null;
  return { url, name, shortUrl: url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""), edit: () => setMode("edit"), remove: () => setMode("remove"), dialog };
}

function LinkRow({ id }: { id: LinkKey }) {
  const link = useLink(id);
  const icon = buttonClass({ variant: "ghost", size: "icon" });
  return (
    <li className="flex flex-wrap items-center gap-4 rounded-lg border border-line p-4">
      {id === "linkedin" ? (
        <LinkedInMark className="size-9 shrink-0" />
      ) : (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-ice-soft text-blue">
          <Globe aria-hidden="true" className="size-5" />
        </span>
      )}
      <div className="min-w-0 flex-1 basis-52">
        <h3 className="font-semibold">
          {link.name} <span className="text-sm font-normal text-muted">(optional)</span>
        </h3>
        <p className="break-all text-sm text-muted">{link.url ? link.shortUrl : links[id].text}</p>
      </div>
      {link.url ? (
        <div className="flex">
          <a href={link.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${link.name} in a new tab`} className={icon}>
            <ExternalLink aria-hidden="true" className="size-4" />
          </a>
          <button type="button" onClick={link.edit} aria-label={`Edit ${link.name}`} className={icon}>
            <Pencil aria-hidden="true" className="size-4" />
          </button>
          <button type="button" onClick={link.remove} aria-label={`Remove ${link.name}`} className={icon}>
            <Trash2 aria-hidden="true" className="size-4" />
          </button>
        </div>
      ) : (
        <button type="button" onClick={link.edit} className={buttonClass({ variant: "outline", size: "sm" })}>
          <Plus aria-hidden="true" className="size-4" /> Add {id === "linkedin" ? "LinkedIn" : "website"}
        </button>
      )}
      {link.dialog}
    </li>
  );
}

export function LinksView() {
  return (
    <Card title="Links & Profiles">
      <p className="mb-3 text-sm text-muted">Both are optional. AVENUE saves the address only: it does not sign in to, read or copy anything from these sites.</p>
      <ul className="stagger space-y-3">
        <LinkRow id="linkedin" />
        <LinkRow id="portfolio" />
      </ul>
    </Card>
  );
}

export function PreferencesView() {
  const { career, setCareer } = useDemo();
  const [editing, setEditing] = useState(false);
  const { preferences } = career;
  const rows: [string, string[]][] = [
    ["Career interests", preferences.interests],
    ["Preferred working arrangements", preferences.arrangements],
    ["Preferred locations", preferences.locations],
    ["Employment type", preferences.employmentType ? [preferences.employmentType] : []],
    ["Availability", preferences.availability ? [preferences.availability] : []],
  ];

  return (
    <>
      <Card title="Preferences" action={<EditButton label="Edit preferences" onClick={() => setEditing(true)} />}>
        <p className="mb-2 text-sm text-muted">What you are looking for next. This stays private.</p>
        <dl className="divide-y divide-line">
          {rows.map(([term, values]) => (
            <div key={term} className="py-4">
              <dt className="mb-2 text-sm font-semibold">{term}</dt>
              <dd className="flex flex-wrap gap-2">
                {values.length ? (
                  values.map((v) => (
                    <span key={v} className="rounded-md bg-ice-soft px-3 py-1 text-sm">
                      {v}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-muted">Not set</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      {editing && (
        <FormDialog
          title="Career preferences"
          schema={preferencesSchema}
          values={{ ...preferences, interests: preferences.interests.join(", ") }}
          done="Preferences saved."
          onSave={(values) => setCareer((c) => ({ ...c, preferences: { ...values, interests: values.interests.split(",").map((i) => i.trim()).filter(Boolean) } }))}
          onClose={() => setEditing(false)}
        >
          {({ register, formState: { errors } }) => (
            <>
              <Input {...register("interests")} label="Career interests" hint="Separate with commas." error={errors.interests?.message} />
              {(
                [
                  ["arrangements", "Preferred working arrangements", arrangements],
                  ["locations", "Preferred locations", locations],
                ] as const
              ).map(([name, legend, values]) => (
                <fieldset key={name}>
                  <legend className="mb-2 text-sm font-medium">{legend}</legend>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    {values.map((value) => (
                      <Checkbox key={value} {...register(name)} id={`${name}-${value}`} value={value}>
                        {value}
                      </Checkbox>
                    ))}
                  </div>
                </fieldset>
              ))}
              <Select {...register("employmentType")} label="Employment type">
                <option value="">Not set</option>
                {options(employmentTypeOptions)}
              </Select>
              <Select {...register("availability")} label="Availability">
                <option value="">Not set</option>
                {options(availabilityOptions)}
              </Select>
            </>
          )}
        </FormDialog>
      )}
    </>
  );
}
