"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Copy, Pencil, Plug, Plus } from "lucide-react";
import { Alert, Input, Select, Textarea, buttonClass, cn } from "@avenue/ui";
import { FormDialog, Switch, useConfirm } from "@/components/ui/controls";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader, Panel, Status } from "@/components/ui/page";
import { formatDate } from "@/lib/format";
import { TODAY } from "@/lib/mock-data/seed";
import { auditModules, templateCategories, type Template, type WorkflowRules, type WorkflowStage } from "@/lib/mock-data/types";
import { log, newId, upsert } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";
import { adminCrumbs } from "./users";

const slas = ["1 business day", "2 business days", "3 business days", "5 business days", "10 business days", "No target"];
// These are fixed ends of the pipeline and cannot be switched off.
const locked = ["Submitted", "Offer", "Hired", "Rejected", "Withdrawn"];
const ruleLabels: Record<keyof WorkflowRules, [string, string]> = {
  offerApproval: ["Offer approval", "An offer must be approved before it can be issued."],
  placementApproval: ["Placement approval", "A manager confirms a placement before handover."],
  slaTracking: ["Track stage targets", "Flag applications that sit in a stage for too long."],
  automation: ["Automation rules", "Run the listed rule when an application enters a stage."],
};

export function WorkflowSettings() {
  const { db, run } = useStore();
  const [stages, setStages] = useState(db.workflow);
  const [rules, setRules] = useState(db.rules);
  const dirty = JSON.stringify([stages, rules]) !== JSON.stringify([db.workflow, db.rules]);
  const change = (index: number, patch: Partial<WorkflowStage>) => setStages((list) => list.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  const move = (index: number, by: number) =>
    setStages((list) => {
      const next = [...list];
      [next[index], next[index + by]] = [next[index + by]!, next[index]!];
      return next;
    });

  return (
    <>
      <PageHeader
        crumbs={adminCrumbs("Workflow Settings")}
        title="Workflow Settings"
        description="Pipeline stages, targets, rules and approvals."
        actions={
          <>
            <button
              type="button"
              disabled={!dirty}
              className={buttonClass({ variant: "outline" })}
              onClick={() => {
                setStages(db.workflow);
                setRules(db.rules);
              }}
            >
              Discard changes
            </button>
            <button type="button" disabled={!dirty} className={buttonClass()} onClick={() => run((s, actor) => log({ ...s, workflow: stages, rules }, actor, "Administration", "Changed workflow settings", "Recruitment workflow"), "Workflow saved.")}>
              Save changes
            </button>
          </>
        }
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
        <Panel title="Pipeline stages">
          <ol className="space-y-2">
            {stages.map((stage, i) => (
              <li key={stage.id} className={cn("flex flex-wrap items-center gap-3 rounded-md border border-line px-3 py-2", !stage.enabled && "bg-canvas")}>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ice text-xs font-semibold">{i + 1}</span>
                <span className="min-w-52 flex-1 text-sm">
                  <span className="block font-semibold text-navy">{stage.id}</span>
                  <span className="block text-xs text-muted">{stage.description}</span>
                  <span className="block text-xs text-muted">Rule: {stage.rule}</span>
                </span>
                <Select label={`Target time for ${stage.id}`} hideLabel className="w-44" value={stage.sla} onChange={(e) => change(i, { sla: e.target.value })}>
                  {slas.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
                <span className="w-12">
                  {locked.includes(stage.id) ? <span className="text-xs text-muted">Fixed</span> : <Switch hideLabel label={`Use the ${stage.id} stage`} checked={stage.enabled} onChange={(enabled) => change(i, { enabled })} />}
                </span>
                <span className="flex gap-1">
                  {(
                    [
                      ["up", ArrowUp, -1, i === 0],
                      ["down", ArrowDown, 1, i === stages.length - 1],
                    ] as const
                  ).map(([name, Icon, by, disabled]) => (
                    <button key={name} type="button" aria-label={`Move ${stage.id} ${name}`} disabled={disabled} onClick={() => move(i, by)} className="inline-flex size-9 items-center justify-center rounded-md border border-line hover:bg-ice-soft disabled:opacity-40">
                      <Icon aria-hidden="true" className="size-4" />
                    </button>
                  ))}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-muted">A disabled stage is hidden from the Kanban board.</p>
        </Panel>
        <Panel title="Rules and approvals" className="self-start">
          <div className="space-y-4">
            {(Object.keys(ruleLabels) as (keyof WorkflowRules)[]).map((key) => (
              <Switch key={key} label={ruleLabels[key][0]} hint={ruleLabels[key][1]} checked={rules[key]} onChange={(value) => setRules((r) => ({ ...r, [key]: value }))} />
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}

export function Templates() {
  const { db, user, run } = useStore();
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState(db.templates[0]?.id);
  const [editing, setEditing] = useState<Template | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const rows = db.templates.filter((t) => !category || t.category === category);
  const preview = rows.find((t) => t.id === selected) ?? rows[0];
  const save = (template: Template, action: string, message: string) => {
    run((s, actor) => log({ ...s, templates: upsert(s.templates, { ...template, updatedAt: TODAY, updatedBy: user.name }) }, actor, "Administration", action, template.name), message);
    setSelected(template.id);
  };
  const blank: Template = { id: "", name: "", category: "Email", subject: "", body: "Dear {{candidate_first_name}},\n\n", status: "Draft", updatedAt: TODAY, updatedBy: user.name };

  return (
    <>
      <PageHeader
        crumbs={adminCrumbs("Templates")}
        title="Templates"
        description="Email, interview, assessment, offer and candidate message wording."
        actions={
          <button type="button" className={buttonClass()} onClick={() => setEditing(blank)}>
            <Plus aria-hidden="true" className="size-4" /> Create Template
          </button>
        }
      />
      <div role="group" aria-label="Template category" className="mb-3 flex flex-wrap gap-2">
        {["", ...templateCategories].map((c) => (
          <button key={c || "all"} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={cn("min-h-10 rounded-md border px-3 text-sm font-medium", category === c ? "border-navy bg-navy text-white" : "border-line bg-white hover:bg-ice-soft")}>
            {c || "All templates"} ({db.templates.filter((t) => !c || t.category === c).length})
          </button>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Templates">
          {rows.length ? (
            <ul className="divide-y divide-line">
              {rows.map((t) => (
                <li key={t.id}>
                  <button type="button" aria-pressed={preview?.id === t.id} onClick={() => setSelected(t.id)} className={cn("flex w-full flex-wrap items-center justify-between gap-2 rounded-md px-3 py-2.5 text-left text-sm", preview?.id === t.id ? "bg-ice" : "hover:bg-ice-soft")}>
                    <span>
                      <span className="block font-semibold text-navy">{t.name}</span>
                      <span className="block text-xs text-muted">
                        {t.category} · updated {formatDate(t.updatedAt)} by {t.updatedBy}
                      </span>
                    </span>
                    <Status value={t.status} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No templates in this category yet.</p>
          )}
        </Panel>
        {preview && (
          <Panel
            title="Template preview"
            className="self-start"
            action={
              <span className="flex gap-2">
                <button type="button" className={buttonClass({ variant: "outline", size: "sm" })} onClick={() => setEditing(preview)}>
                  <Pencil aria-hidden="true" className="size-4" /> Edit
                </button>
                <button type="button" className={buttonClass({ variant: "outline", size: "sm" })} onClick={() => save({ ...preview, id: newId("t"), name: `${preview.name} (copy)`, status: "Draft" }, "Duplicated template", "Template duplicated.")}>
                  <Copy aria-hidden="true" className="size-4" /> Duplicate
                </button>
              </span>
            }
          >
            <p className="text-sm">
              <span className="text-muted">Subject:</span> <strong>{preview.subject}</strong>
            </p>
            <p className="mt-3 whitespace-pre-wrap rounded-md border border-line bg-canvas p-4 text-sm">{preview.body}</p>
            <p className="mt-2 text-xs text-muted">Words in double braces are filled in for each candidate.</p>
          </Panel>
        )}
      </div>
      <FormDialog
        wide
        open={!!editing}
        onClose={() => {
          setEditing(null);
          setErrors({});
        }}
        title={editing?.id ? "Edit template" : "Create template"}
        submit="Save template"
        onSubmit={(data) => {
          const values = Object.fromEntries(data) as Record<string, string>;
          const found: Record<string, string> = {};
          for (const key of ["name", "subject", "body"]) if (!values[key]?.trim()) found[key] = "This is required.";
          setErrors(found);
          if (Object.keys(found).length) return false;
          save(
            { ...editing!, id: editing!.id || newId("t"), name: values.name!, subject: values.subject!, body: values.body!, category: values.category as Template["category"], status: values.status as Template["status"] },
            editing!.id ? "Edited template" : "Created template",
            "Template saved.",
          );
        }}
      >
        <Input label="Template name" name="name" required defaultValue={editing?.name} error={errors.name} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Category" name="category" defaultValue={editing?.category}>
            {templateCategories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
          <Select label="Status" name="status" defaultValue={editing?.status}>
            <option>Active</option>
            <option>Draft</option>
          </Select>
        </div>
        <Input label="Subject" name="subject" required defaultValue={editing?.subject} error={errors.subject} />
        <Textarea label="Message" name="body" rows={8} required defaultValue={editing?.body} error={errors.body} />
      </FormDialog>
    </>
  );
}

export function Integrations() {
  const { db, run } = useStore();
  const { ask, dialog } = useConfirm();
  const set = (id: string, connected: boolean, name: string) =>
    run(
      (s, actor) => log({ ...s, integrations: s.integrations.map((x) => (x.id === id ? { ...x, connected, lastSync: connected ? "Just now" : "Never" } : x)) }, actor, "Administration", connected ? "Connected integration" : "Disconnected integration", name, "Simulated"),
      `${name} ${connected ? "connected" : "disconnected"} (simulated).`,
    );
  return (
    <>
      <PageHeader crumbs={adminCrumbs("Integrations")} title="Integrations" description="Systems that AVENUE Talent is designed to work with." />
      <Alert className="mb-4">No external service is contacted. These connection states are for demonstration only.</Alert>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {db.integrations.map((x) => (
          <li key={x.id} className="flex flex-col rounded-lg border border-line bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-11 items-center justify-center rounded-md bg-ice-soft text-blue">
                <Plug aria-hidden="true" className="size-5" />
              </span>
              <Status value={x.connected ? "Connected" : "Not connected"} />
            </div>
            <h2 className="mt-3 text-base text-navy">{x.name}</h2>
            <p className="text-xs text-muted">{x.category}</p>
            <p className="mt-2 flex-1 text-sm">{x.description}</p>
            <p className="mt-2 text-xs text-muted">Last synchronised: {x.lastSync}</p>
            <button
              type="button"
              aria-label={`${x.connected ? "Disconnect" : "Connect"} ${x.name}`}
              className={buttonClass({ variant: x.connected ? "outline" : "primary", size: "sm", className: "mt-3" })}
              onClick={() => (x.connected ? ask({ title: `Disconnect ${x.name}?`, body: "Features that depend on it would stop working.", action: "Disconnect", danger: true, onConfirm: () => set(x.id, false, x.name) }) : set(x.id, true, x.name))}
            >
              {x.connected ? "Disconnect" : "Connect"}
            </button>
          </li>
        ))}
      </ul>
      {dialog}
    </>
  );
}

export function AuditLogs() {
  const { db } = useStore();
  const users = [...new Set(db.audit.map((a) => a.user))].sort();
  return (
    <>
      <PageHeader crumbs={adminCrumbs("Audit Logs")} title="Audit Logs" description="Who did what, and when. Your actions in this session appear here." />
      <DataTable
        label="Audit log"
        noun="entries"
        rows={db.audit}
        getId={(a) => a.id}
        pageSize={12}
        searchText={(a) => `${a.action}|${a.record}|${a.detail}|${a.user}`}
        searchPlaceholder="Search actions and records…"
        initialSort={{ id: "at", down: true }}
        filters={[
          { id: "module", label: "Areas", options: [...auditModules], match: (a, v) => a.module === v },
          { id: "user", label: "Users", options: users, match: (a, v) => a.user === v },
        ]}
        columns={[
          { id: "at", header: "When", sort: (a) => a.at, cell: (a) => <span className="whitespace-nowrap">{formatDate(a.at)}, {a.at.slice(11)}</span> },
          { id: "user", header: "User", sort: (a) => a.user, cell: (a) => <span className="whitespace-nowrap">{a.user}</span> },
          { id: "action", header: "Action", sort: (a) => a.action, cell: (a) => a.action },
          { id: "module", header: "Area", sort: (a) => a.module, cell: (a) => a.module },
          { id: "record", header: "Record", cell: (a) => a.record },
          { id: "detail", header: "Detail", cell: (a) => a.detail },
        ]}
      />
    </>
  );
}
