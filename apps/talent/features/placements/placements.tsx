"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, ClipboardList, Rocket, UserCheck } from "lucide-react";
import { Checkbox, Select, Textarea, buttonClass } from "@avenue/ui";
import { ActionMenu } from "@/components/ui/controls";
import { DataTable } from "@/components/ui/data-table";
import { Facts, Kpis, NotFound, PageHeader, Panel, Person, Status } from "@/components/ui/page";
import { formatDate } from "@/lib/format";
import type { Placement, PlacementStatus } from "@/lib/mock-data/types";
import { fullName, savePlacement, userName } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

const placementStatuses: PlacementStatus[] = ["Pre-boarding", "Onboarding", "Started", "Completed"];
const done = (p: Placement) => p.checklist.filter((c) => c.done).length;

export function PlacementRegister() {
  const { db } = useStore();
  const nameOf = (p: Placement) => fullName(db.candidates.find((c) => c.id === p.candidateId)!);
  return (
    <>
      <PageHeader crumbs={[{ label: "Placements" }]} title="Placements" description="Accepted offers, onboarding progress and handover." />
      <Kpis
        items={[
          { icon: UserCheck, value: db.placements.length, label: "Placements" },
          { icon: ClipboardList, value: db.placements.filter((p) => p.status === "Pre-boarding" || p.status === "Onboarding").length, label: "Onboarding" },
          { icon: Rocket, value: db.placements.filter((p) => p.status === "Started").length, label: "Started" },
          { icon: CheckCircle2, value: db.placements.filter((p) => p.handedOver).length, label: "Handed over" },
        ]}
      />
      <DataTable
        label="Placements"
        noun="placements"
        rows={db.placements}
        getId={(p) => p.id}
        searchText={(p) => `${nameOf(p)}|${p.position}|${p.department}`}
        searchPlaceholder="Search by candidate, position or department…"
        filters={[{ id: "status", label: "Statuses", options: placementStatuses, match: (p, v) => p.status === v }]}
        columns={[
          { id: "candidate", header: "Candidate", sort: nameOf, cell: (p) => <Person name={nameOf(p)} href={`/placements/${p.id}`} /> },
          { id: "position", header: "Position", sort: (p) => p.position, cell: (p) => p.position },
          { id: "department", header: "Department", sort: (p) => p.department, cell: (p) => p.department },
          { id: "start", header: "Start date", sort: (p) => p.startDate, cell: (p) => <span className="whitespace-nowrap">{formatDate(p.startDate)}</span> },
          {
            id: "checklist",
            header: "Checklist",
            sort: done,
            cell: (p) => (
              <span className="flex items-center gap-2">
                <progress value={done(p)} max={p.checklist.length} aria-label={`${nameOf(p)} onboarding progress`} className="h-2 w-20 accent-navy" />
                <span className="text-xs">
                  {done(p)}/{p.checklist.length}
                </span>
              </span>
            ),
          },
          { id: "status", header: "Status", sort: (p) => p.status, cell: (p) => <Status value={p.status} /> },
          { id: "actions", header: "Actions", cell: (p) => <ActionMenu label={`Actions for ${nameOf(p)}`} actions={[{ label: "View placement", href: `/placements/${p.id}` }, { label: "View offer", href: `/offers/${p.offerId}` }]} /> },
        ]}
      />
    </>
  );
}

export function PlacementDetails() {
  const { db } = useStore();
  const { id } = useParams<{ id: string }>();
  const placement = db.placements.find((p) => p.id === id);
  if (!placement) return <NotFound what="Placement" href="/placements" back="All placements" />;
  return <Details key={placement.id} placement={placement} />;
}

function Details({ placement }: { placement: Placement }) {
  const { db, run } = useStore();
  const [notes, setNotes] = useState(placement.handoverNotes);
  const candidate = db.candidates.find((c) => c.id === placement.candidateId)!;
  const name = fullName(candidate);
  const complete = done(placement) === placement.checklist.length;
  const save = (changes: Partial<Placement>, message?: string, action?: string) => run((s, actor) => savePlacement(s, actor, { ...s.placements.find((p) => p.id === placement.id)!, handoverNotes: notes, ...changes }, action), message);

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Placements", href: "/placements" }, { label: name }]}
        title="Placement & Onboarding Handover"
        description={`${name}, ${placement.position}`}
        actions={
          <>
            <Status value={placement.status} />
            <Link href={`/offers/${placement.offerId}`} className={buttonClass({ variant: "outline" })}>
              View offer
            </Link>
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
        <div className="space-y-4">
          <Panel title="Placement">
            <Person name={name} detail={candidate.email} href={`/candidates/${candidate.id}`} />
            <Facts
              className="mt-3"
              items={[
                ["Position", placement.position],
                ["Department", placement.department],
                ["Start date", formatDate(placement.startDate)],
                ["Line manager", userName(db, placement.managerId)],
              ]}
            />
            <Select label="Status" className="mt-3" value={placement.status} onChange={(e) => save({ status: e.target.value as PlacementStatus }, "Status updated.")}>
              {placementStatuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </Panel>
        </div>
        <div className="space-y-4">
          <Panel
            title="Onboarding checklist"
            action={
              <span className="text-sm text-muted">
                {done(placement)} of {placement.checklist.length} done
              </span>
            }
          >
            <div className="space-y-3">
              {placement.checklist.map((step, i) => (
                <Checkbox key={step.label} name={`step-${i}`} checked={step.done} onChange={(e) => save({ checklist: placement.checklist.map((s, n) => (n === i ? { ...s, done: e.target.checked } : s)) })}>
                  {step.label}
                </Checkbox>
              ))}
            </div>
          </Panel>
          <Panel title="Handover">
            <Textarea label="Handover notes for the line manager" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-muted">{placement.handedOver ? "Handover recorded." : complete ? "Ready to hand over." : "Finish the checklist to hand over."}</p>
              <span className="flex gap-2">
                <button type="button" className={buttonClass({ variant: "outline" })} onClick={() => save({}, "Notes saved.")}>
                  Save notes
                </button>
                <button type="button" disabled={!complete || placement.handedOver} className={buttonClass()} onClick={() => save({ handedOver: true, status: "Completed" }, "Handover completed.", "Completed handover")}>
                  Complete handover
                </button>
              </span>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
