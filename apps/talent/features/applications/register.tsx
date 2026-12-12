"use client";

import Link from "next/link";
import { useState, type DragEvent } from "react";
import { CalendarDays, Columns3, FileText, Handshake, List, Plus, Star, UserCheck } from "lucide-react";
import { Select, buttonClass, cn } from "@avenue/ui";
import { ActionMenu, FormDialog, downloadText, toCsv, type Action } from "@/components/ui/controls";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Kpis, PageHeader, Person, Status } from "@/components/ui/page";
import { formatDate } from "@/lib/format";
import { sources, stages, type Application, type Stage } from "@/lib/mock-data/types";
import { activeApplication, candidateOf, closedStages, fullName, moveApplication, newApplication, roleOf, userName } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

function Stars({ value }: { value: number }) {
  return (
    <span aria-label={value ? `${value} out of 5` : "Not rated"} role="img" className="inline-flex text-blue">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} aria-hidden="true" className={cn("size-3.5", n <= value ? "fill-current" : "text-line-strong")} />
      ))}
    </span>
  );
}

function ViewSwitch({ view }: { view: "list" | "kanban" }) {
  return (
    <nav aria-label="Applications view" className="mb-3 flex gap-1 border-b border-line">
      {(
        [
          ["list", "List View", "/applications", List],
          ["kanban", "Kanban View", "/applications/kanban", Columns3],
        ] as const
      ).map(([id, label, href, Icon]) => (
        <Link key={id} href={href} aria-current={view === id ? "page" : undefined} className={cn("flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-medium", view === id ? "border-navy text-navy" : "border-transparent text-muted hover:text-ink")}>
          <Icon aria-hidden="true" className="size-4" /> {label}
        </Link>
      ))}
    </nav>
  );
}

function Header({ view, onAdd }: { view: "list" | "kanban"; onAdd: () => void }) {
  const { db } = useStore();
  const count = (test: (a: Application) => boolean) => db.applications.filter(test).length;
  const exportAll = () =>
    downloadText("applications.csv", toCsv([["Reference", "Candidate", "Opportunity", "Applied", "Stage", "Priority", "Source"], ...db.applications.map((a) => [a.ref, fullName(candidateOf(db, a)), roleOf(db, a).title, a.appliedAt, a.stage, a.priority, a.source])]));
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Applications", href: view === "list" ? undefined : "/applications" }, ...(view === "kanban" ? [{ label: "Kanban" }] : [])]}
        title="Applications"
        description="Review, manage and progress all candidate applications."
        actions={
          <>
            <button type="button" onClick={exportAll} className={buttonClass({ variant: "outline" })}>
              Export
            </button>
            <button type="button" onClick={onAdd} className={buttonClass()}>
              <Plus aria-hidden="true" className="size-4" /> Add Application
            </button>
          </>
        }
      />
      <Kpis
        items={[
          { icon: FileText, value: db.applications.length, label: "Total applications" },
          { icon: UserCheck, value: count((a) => !closedStages.includes(a.stage)), label: "In progress" },
          { icon: Star, value: count((a) => a.stage === "Shortlisted"), label: "Shortlisted" },
          { icon: CalendarDays, value: count((a) => a.stage === "Interview"), label: "At interview" },
          { icon: Handshake, value: count((a) => a.stage === "Offer"), label: "At offer" },
        ]}
      />
      <ViewSwitch view={view} />
    </>
  );
}

function AddApplication({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { db, run } = useStore();
  const [errors, setErrors] = useState({ candidate: "", opportunity: "" });
  const close = () => {
    setErrors({ candidate: "", opportunity: "" });
    onClose();
  };
  return (
    <FormDialog
      open={open}
      onClose={close}
      title="Add application"
      submit="Create application"
      onSubmit={(data) => {
        const candidate = String(data.get("candidate"));
        const opportunity = String(data.get("opportunity"));
        const next = {
          candidate: candidate ? "" : "Choose a candidate.",
          opportunity: !opportunity ? "Choose an opportunity." : candidate && activeApplication(db, candidate, opportunity) ? "This candidate already has an open application for this role." : "",
        };
        setErrors(next);
        if (next.candidate || next.opportunity) return false;
        run((s, actor) => newApplication(s, actor, candidate, opportunity).db, "Application added.");
      }}
    >
      <Select label="Candidate" name="candidate" error={errors.candidate}>
        <option value="">Choose a candidate</option>
        {db.candidates
          .filter((c) => !c.archived)
          .map((c) => (
            <option key={c.id} value={c.id}>
              {fullName(c)}
            </option>
          ))}
      </Select>
      <Select label="Opportunity" name="opportunity" error={errors.opportunity}>
        <option value="">Choose an opportunity</option>
        {db.opportunities
          .filter((o) => o.status === "Published")
          .map((o) => (
            <option key={o.id} value={o.id}>
              {o.title} ({o.location})
            </option>
          ))}
      </Select>
    </FormDialog>
  );
}

export function ApplicationList() {
  const { db, run } = useStore();
  const [adding, setAdding] = useState(false);
  const name = (a: Application) => fullName(candidateOf(db, a));
  const move = (ids: string[], stage: Stage) => run((s, actor) => ids.reduce((state, id) => moveApplication(state, actor, id, stage), s), `Moved to ${stage}.`);
  const titles = [...new Set(db.applications.map((a) => roleOf(db, a).title))].sort();

  const columns: Column<Application>[] = [
    { id: "candidate", header: "Candidate", sort: name, cell: (a) => <Person name={name(a)} detail={a.ref} href={`/applications/${a.id}`} /> },
    { id: "opportunity", header: "Opportunity", sort: (a) => roleOf(db, a).title, cell: (a) => <span className="block">{roleOf(db, a).title}<span className="block text-xs text-muted">{roleOf(db, a).location}</span></span> },
    { id: "date", header: "Applied", sort: (a) => a.appliedAt, cell: (a) => <span className="whitespace-nowrap">{formatDate(a.appliedAt)}</span> },
    { id: "stage", header: "Stage", sort: (a) => stages.indexOf(a.stage), cell: (a) => <Status value={a.stage} /> },
    { id: "manager", header: "Hiring manager", sort: (a) => userName(db, roleOf(db, a).managerId), cell: (a) => <span className="whitespace-nowrap">{userName(db, roleOf(db, a).managerId)}</span> },
    { id: "priority", header: "Priority", sort: (a) => ["Low", "Medium", "High"].indexOf(a.priority), cell: (a) => <Status value={a.priority} /> },
    { id: "rating", header: "Rating", sort: (a) => a.rating, cell: (a) => <Stars value={a.rating} /> },
    {
      id: "actions",
      header: "Actions",
      cell: (a) => (
        <ActionMenu
          label={`Actions for ${name(a)}`}
          actions={[{ label: "View application", href: `/applications/${a.id}` }, { label: "View candidate", href: `/candidates/${a.candidateId}` }, ...(closedStages.includes(a.stage) ? [] : [{ label: "Reject", danger: true, onSelect: () => move([a.id], "Rejected") } satisfies Action])]}
        />
      ),
    },
  ];

  return (
    <>
      <Header view="list" onAdd={() => setAdding(true)} />
      <DataTable
        label="Applications"
        noun="applications"
        rows={db.applications}
        columns={columns}
        getId={(a) => a.id}
        pageSize={10}
        initialSort={{ id: "date", down: true }}
        searchText={(a) => `${name(a)}|${roleOf(db, a).title}|${a.ref}`}
        searchPlaceholder="Search by candidate, opportunity or reference…"
        filters={[
          { id: "opportunity", label: "Opportunities", options: titles, match: (a, v) => roleOf(db, a).title === v },
          { id: "stage", label: "Stages", options: [...stages], match: (a, v) => a.stage === v },
          { id: "priority", label: "Priorities", options: ["High", "Medium", "Low"], match: (a, v) => a.priority === v },
          { id: "source", label: "Sources", options: [...sources], match: (a, v) => a.source === v },
        ]}
        bulk={(ids, clear) => (
          <ActionMenu
            label="Move selected to stage"
            trigger="Move to stage"
            actions={stages.map((stage) => ({
              label: stage,
              onSelect: () => {
                move(ids, stage);
                clear();
              },
            }))}
          />
        )}
      />
      <AddApplication open={adding} onClose={() => setAdding(false)} />
    </>
  );
}

export function ApplicationKanban() {
  const { db, run } = useStore();
  const [adding, setAdding] = useState(false);
  const [opportunity, setOpportunity] = useState("");
  const [query, setQuery] = useState("");
  const [showClosed, setShowClosed] = useState(true);
  const [dragging, setDragging] = useState("");
  const [over, setOver] = useState<Stage | "">("");
  const columns = db.workflow.filter((s) => s.enabled && (showClosed || (s.id !== "Rejected" && s.id !== "Withdrawn"))).map((s) => s.id);
  const term = query.trim().toLowerCase();
  const rows = db.applications.filter((a) => (!opportunity || a.opportunityId === opportunity) && (!term || `${fullName(candidateOf(db, a))} ${roleOf(db, a).title} ${a.ref}`.toLowerCase().includes(term)));

  const move = (id: string, stage: Stage) => {
    const application = db.applications.find((a) => a.id === id);
    if (!application || application.stage === stage) return;
    run((s, actor) => moveApplication(s, actor, id, stage), `${fullName(candidateOf(db, application))} moved to ${stage}.`);
  };
  const drop = (stage: Stage) => (event: DragEvent) => {
    event.preventDefault();
    setOver("");
    move(event.dataTransfer.getData("text/plain"), stage);
  };

  return (
    <>
      <Header view="kanban" onAdd={() => setAdding(true)} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input type="search" aria-label="Search the board" placeholder="Search by candidate, role or reference…" value={query} onChange={(event) => setQuery(event.target.value)} className="min-h-11 min-w-52 flex-1 rounded-md border border-line-strong/70 bg-white px-3.5 text-sm focus:border-navy" />
        <Select label="Opportunity" hideLabel className="w-64 max-sm:w-full" value={opportunity} onChange={(event) => setOpportunity(event.target.value)}>
          <option value="">All opportunities</option>
          {db.opportunities
            .filter((o) => db.applications.some((a) => a.opportunityId === o.id))
            .map((o) => (
              <option key={o.id} value={o.id}>
                {o.title}
              </option>
            ))}
        </Select>
        <button type="button" aria-pressed={showClosed} onClick={() => setShowClosed((s) => !s)} className={buttonClass({ variant: "outline" })}>
          {showClosed ? "Hide closed stages" : "Show closed stages"}
        </button>
        <Link href="/administration/workflow-settings" className="px-2 text-sm font-semibold text-blue hover:underline">
          Configure pipeline
        </Link>
      </div>
      <p className="mb-2 text-xs text-muted">Drag a card to another column, or use its menu to move it with the keyboard.</p>
      <div role="region" aria-label="Pipeline board" tabIndex={0} className="flex gap-3 overflow-x-auto pb-3">
        {columns.map((stage) => {
          const cards = rows.filter((a) => a.stage === stage);
          return (
            <section
              key={stage}
              aria-label={`${stage}, ${cards.length} applications`}
              data-stage={stage}
              onDragOver={(event) => {
                event.preventDefault();
                setOver(stage);
              }}
              onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget as Node) && setOver("")}
              onDrop={drop(stage)}
              className={cn("flex w-60 shrink-0 flex-col rounded-lg border bg-ice-soft/50 transition-colors", over === stage && dragging ? "border-blue bg-ice" : "border-line")}
            >
              <h2 className="flex items-center justify-between px-3 py-2.5 text-sm text-navy">
                {stage}
                <span className="rounded-full bg-white px-2 text-xs">{cards.length}</span>
              </h2>
              <ul className="flex max-h-[32rem] min-h-24 flex-col gap-2 overflow-y-auto px-2 pb-2">
                {cards.map((a) => {
                  const name = fullName(candidateOf(db, a));
                  return (
                    <li
                      key={a.id}
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", a.id);
                        setDragging(a.id);
                      }}
                      onDragEnd={() => {
                        setDragging("");
                        setOver("");
                      }}
                      className={cn("cursor-grab rounded-md border border-line bg-white p-2.5 shadow-soft", dragging === a.id && "opacity-50")}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <Person name={name} detail={roleOf(db, a).title} href={`/applications/${a.id}`} />
                        <ActionMenu label={`Move ${name}`} actions={columns.filter((s) => s !== stage).map((s) => ({ label: `Move to ${s}`, onSelect: () => move(a.id, s) }))} />
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <Stars value={a.rating} />
                        <Status value={a.priority} />
                      </div>
                      <p className="mt-1 text-xs text-muted">Applied {formatDate(a.appliedAt)}</p>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      <AddApplication open={adding} onClose={() => setAdding(false)} />
    </>
  );
}
