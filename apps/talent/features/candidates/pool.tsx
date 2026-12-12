"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarClock, Layers, ShieldCheck, Upload, UserPlus, Zap } from "lucide-react";
import { Select, buttonClass, cn } from "@avenue/ui";
import { ActionMenu, FormDialog, downloadText, toCsv, useConfirm } from "@/components/ui/controls";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Kpis, PageHeader, Person, Status } from "@/components/ui/page";
import { formatDate } from "@/lib/format";
import { TODAY, addDays, locations } from "@/lib/mock-data/seed";
import type { Candidate } from "@/lib/mock-data/types";
import { activeApplication, fullName, newApplication, saveCandidate } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

export function TalentPool() {
  const { db, run } = useStore();
  const { ask, dialog } = useConfirm();
  const [segment, setSegment] = useState("");
  const [inviting, setInviting] = useState<Candidate | null>(null);
  const [error, setError] = useState("");
  const pool = db.candidates.filter((c) => c.inTalentPool && !c.archived);
  const segments = [...new Set(pool.map((c) => c.segment).filter(Boolean))];
  const rows = segment ? pool.filter((c) => c.segment === segment) : pool;

  const remove = (ids: string[], done?: () => void) =>
    ask({
      title: "Remove from talent pool?",
      body: "Their candidate record stays in the directory.",
      action: "Remove",
      onConfirm: () => {
        run((s, actor) => ids.reduce((state, id) => saveCandidate(state, actor, { ...state.candidates.find((c) => c.id === id)!, inTalentPool: false }), s), "Removed from the talent pool.");
        done?.();
      },
    });
  const exportRows = (list: Candidate[]) => downloadText("talent-pool.csv", toCsv([["Name", "Current role", "Location", "Skills", "Availability", "Consent"], ...list.map((c) => [fullName(c), c.currentRole, c.location, c.skills.join("; "), c.availability, c.consent.status])]));

  const columns: Column<Candidate>[] = [
    { id: "name", header: "Candidate", sort: fullName, cell: (c) => <Person name={fullName(c)} detail={c.location} href={`/candidates/${c.id}`} /> },
    { id: "role", header: "Current role", sort: (c) => c.currentRole, cell: (c) => <span className="block">{c.currentRole}<span className="block text-xs text-muted">{c.experienceYears} years</span></span> },
    { id: "skills", header: "Key skills", cell: (c) => <span className="flex max-w-36 flex-wrap gap-1 2xl:max-w-60">{c.skills.map((s) => <span key={s} className="rounded-full bg-ice-soft px-2 py-0.5 text-xs">{s}</span>)}</span> },
    { id: "availability", header: "Availability", sort: (c) => c.availability, cell: (c) => <span className="2xl:whitespace-nowrap">{c.availability}</span> },
    { id: "consent", header: "Consent", sort: (c) => c.consent.status, cell: (c) => <Status value={c.consent.status} /> },
    {
      id: "retention",
      header: "Keep until",
      sort: (c) => c.consent.expires,
      cell: (c) => <span className={cn("2xl:whitespace-nowrap", c.consent.expires <= addDays(TODAY, 30) && "font-semibold text-warning")}>{formatDate(c.consent.expires)}</span>,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (c) => (
        <ActionMenu
          label={`Actions for ${fullName(c)}`}
          actions={[
            { label: "View profile", href: `/candidates/${c.id}` },
            ...(c.consent.status === "Withdrawn" ? [] : [{ label: "Add to opportunity", onSelect: () => setInviting(c) }]),
            ...(c.consent.status === "Expiring" ? [{ label: "Record renewed consent", onSelect: () => run((s, actor) => saveCandidate(s, actor, { ...c, consent: { status: "Granted", expires: addDays(TODAY, 365) } }), "Consent renewed (demonstration).") }] : []),
            { label: "Remove from pool", danger: true, onSelect: () => remove([c.id]) },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Talent Pool" }]}
        title="Talent Pool"
        description="Qualified people to consider for current and future opportunities."
        actions={
          <>
            <button type="button" onClick={() => exportRows(rows)} className={buttonClass({ variant: "outline" })}>
              Export list
            </button>
            <Link href="/candidates/import" className={buttonClass({ variant: "outline" })}>
              <Upload aria-hidden="true" className="size-4" /> Import
            </Link>
            <Link href="/candidates/new" className={buttonClass()}>
              <UserPlus aria-hidden="true" className="size-4" /> Add Candidate
            </Link>
          </>
        }
      />
      <Kpis
        items={[
          { icon: Layers, value: pool.length, label: "In the talent pool" },
          { icon: Zap, value: pool.filter((c) => c.availability === "Available now").length, label: "Available now" },
          { icon: ShieldCheck, value: pool.filter((c) => c.consent.status === "Granted").length, label: "Consent on record" },
          { icon: CalendarClock, value: pool.filter((c) => c.consent.status !== "Granted").length, label: "Consent needs attention" },
        ]}
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[13rem_minmax(0,1fr)]">
        <nav aria-label="Segments" className="self-start rounded-lg border border-line bg-white p-2">
          <h2 className="px-2 py-1.5 text-sm text-navy">Segments</h2>
          <ul className="flex gap-1 overflow-x-auto xl:block">
            {["", ...segments].map((name) => (
              <li key={name || "all"}>
                <button type="button" aria-pressed={segment === name} onClick={() => setSegment(name)} className={cn("flex min-h-10 w-full items-center justify-between gap-3 whitespace-nowrap rounded-md px-2 text-sm", segment === name ? "bg-ice font-semibold text-navy" : "hover:bg-ice-soft")}>
                  {name || "All talent"}
                  <span className="text-xs text-muted">{name ? pool.filter((c) => c.segment === name).length : pool.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">
          <DataTable
            key={segment}
            label="Talent pool"
            noun="people"
            rows={rows}
            columns={columns}
            getId={(c) => c.id}
            searchText={(c) => `${fullName(c)}|${c.currentRole}|${c.skills.join(" ")}`}
            searchPlaceholder="Search by name, skill or role…"
            filters={[
              { id: "location", label: "Locations", options: locations, match: (c, v) => c.location === v },
              { id: "availability", label: "Availability", options: ["Available now", "30 days notice", "60 days notice"], match: (c, v) => c.availability === v },
              { id: "consent", label: "Consent", options: ["Granted", "Expiring", "Withdrawn"], match: (c, v) => c.consent.status === v },
            ]}
            bulk={(ids, clear) => (
              <>
                <button type="button" className={buttonClass({ variant: "outline", size: "sm" })} onClick={() => exportRows(rows.filter((c) => ids.includes(c.id)))}>
                  Export selected
                </button>
                <button type="button" className={buttonClass({ variant: "outline", size: "sm" })} onClick={() => remove(ids, clear)}>
                  Remove
                </button>
              </>
            )}
          />
        </div>
      </div>
      <FormDialog
        open={!!inviting}
        onClose={() => {
          setInviting(null);
          setError("");
        }}
        title="Add to opportunity"
        description={inviting ? `Create an application for ${fullName(inviting)}.` : undefined}
        submit="Create application"
        onSubmit={(data) => {
          const opportunityId = String(data.get("opportunity"));
          const problem = !opportunityId ? "Choose an opportunity." : activeApplication(db, inviting!.id, opportunityId) ? "There is already an open application for this role." : "";
          if (problem) {
            setError(problem);
            return false;
          }
          run((s, actor) => newApplication(s, actor, inviting!.id, opportunityId).db, "Application created.");
        }}
      >
        <Select label="Opportunity" name="opportunity" error={error}>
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
      {dialog}
    </>
  );
}
