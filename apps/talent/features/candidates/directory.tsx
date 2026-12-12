"use client";

import Link from "next/link";
import { Archive, Eye, FileText, Layers, Pencil, Star, UserCheck, UserPlus, Upload, Users } from "lucide-react";
import { buttonClass } from "@avenue/ui";
import { ActionMenu, useConfirm } from "@/components/ui/controls";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Kpis, PageHeader, Person, Status } from "@/components/ui/page";
import { formatDate } from "@/lib/format";
import { locations } from "@/lib/mock-data/seed";
import { sources, type Candidate, type Db } from "@/lib/mock-data/types";
import { closedStages, fullName, saveCandidate } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

export const statuses = ["Active applicant", "Shortlisted", "In interview", "Offered", "Hired", "Not in process", "Archived"];

/** A candidate's status follows from their applications. */
export function candidateStatus(db: Db, candidate: Candidate) {
  if (candidate.archived) return "Archived";
  const mine = db.applications.filter((a) => a.candidateId === candidate.id);
  const has = (...stages: string[]) => mine.some((a) => stages.includes(a.stage));
  if (has("Hired")) return "Hired";
  if (has("Offer")) return "Offered";
  if (has("Interview", "Assessment")) return "In interview";
  if (has("Shortlisted")) return "Shortlisted";
  return mine.some((a) => !closedStages.includes(a.stage)) ? "Active applicant" : "Not in process";
}

export function CandidateDirectory() {
  const { db, run } = useStore();
  const { ask, dialog } = useConfirm();
  const count = (id: string) => db.applications.filter((a) => a.candidateId === id).length;
  const rows = db.candidates;
  const current = rows.filter((c) => !c.archived);

  const addToPool = (ids: string[]) =>
    run((s, actor) => ids.reduce((state, id) => saveCandidate(state, actor, { ...state.candidates.find((c) => c.id === id)!, inTalentPool: true }), s), ids.length > 1 ? `${ids.length} candidates added to the talent pool.` : "Added to the talent pool.");
  const archive = (c: Candidate) =>
    c.archived
      ? run((s, actor) => saveCandidate(s, actor, { ...c, archived: false }), `${fullName(c)} restored.`)
      : ask({ title: "Archive candidate?", body: `${fullName(c)} will be hidden from the active views.`, action: "Archive", onConfirm: () => run((s, actor) => saveCandidate(s, actor, { ...c, archived: true }), `${fullName(c)} archived.`) });

  const columns: Column<Candidate>[] = [
    { id: "name", header: "Candidate", sort: fullName, cell: (c) => <Person name={fullName(c)} detail={c.email} href={`/candidates/${c.id}`} /> },
    { id: "role", header: "Current role", sort: (c) => c.currentRole, cell: (c) => <span className="block">{c.currentRole}<span className="block text-xs text-muted">{c.location}</span></span> },
    { id: "experience", header: "Experience", sort: (c) => c.experienceYears, cell: (c) => <span className="whitespace-nowrap">{c.experienceYears} years</span> },
    { id: "qualification", header: "Qualification", cell: (c) => <span className="block max-w-52 text-xs">{c.qualification}</span> },
    { id: "applications", header: "Applications", sort: (c) => count(c.id), cell: (c) => <span className="rounded-full bg-ice-soft px-2.5 py-0.5 text-xs font-semibold">{count(c.id)}</span> },
    { id: "status", header: "Status", sort: (c) => candidateStatus(db, c), cell: (c) => <Status value={candidateStatus(db, c)} /> },
    { id: "activity", header: "Last activity", sort: (c) => c.lastActivity, cell: (c) => <span className="whitespace-nowrap">{formatDate(c.lastActivity)}</span> },
    {
      id: "actions",
      header: "Actions",
      cell: (c) => (
        <ActionMenu
          label={`Actions for ${fullName(c)}`}
          actions={[
            { label: "View profile", icon: Eye, href: `/candidates/${c.id}` },
            { label: "Edit", icon: Pencil, href: `/candidates/${c.id}?edit=1` },
            ...(c.inTalentPool ? [] : [{ label: "Add to talent pool", icon: Layers, onSelect: () => addToPool([c.id]) }]),
            { label: c.archived ? "Restore" : "Archive", icon: Archive, onSelect: () => archive(c) },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Candidates" }]}
        title="Candidates Directory"
        description="A central view of all candidates in AVENUE Talent."
        actions={
          <>
            <Link href="/candidates/import" className={buttonClass({ variant: "outline" })}>
              <Upload aria-hidden="true" className="size-4" /> Import Candidates
            </Link>
            <Link href="/candidates/new" className={buttonClass()}>
              <UserPlus aria-hidden="true" className="size-4" /> Add Candidate
            </Link>
          </>
        }
      />
      <Kpis
        items={[
          { icon: Users, value: current.length, label: "Total candidates" },
          { icon: FileText, value: db.applications.filter((a) => !closedStages.includes(a.stage)).length, label: "Active applications" },
          { icon: Star, value: current.filter((c) => candidateStatus(db, c) === "Shortlisted").length, label: "Shortlisted" },
          { icon: UserCheck, value: current.filter((c) => candidateStatus(db, c) === "Hired").length, label: "Hired" },
        ]}
      />
      <DataTable
        label="Candidates"
        noun="candidates"
        rows={rows}
        columns={columns}
        getId={(c) => c.id}
        pageSize={10}
        searchText={(c) => `${fullName(c)}|${c.email}|${c.ref}|${c.currentRole}|${c.skills.join(" ")}`}
        searchPlaceholder="Search by name, email, skill or reference…"
        filters={[
          { id: "status", label: "Statuses", options: statuses, match: (c, v) => candidateStatus(db, c) === v },
          { id: "location", label: "Locations", options: locations, match: (c, v) => c.location === v },
          { id: "source", label: "Sources", options: [...sources], match: (c, v) => c.source === v },
          { id: "experience", label: "Experience", options: ["0 to 3 years", "4 to 7 years", "8 years or more"], match: (c, v) => (v.startsWith("0") ? c.experienceYears <= 3 : v.startsWith("4") ? c.experienceYears >= 4 && c.experienceYears <= 7 : c.experienceYears >= 8) },
        ]}
        tabs={[
          { label: "All", match: (c) => !c.archived },
          { label: "In interview", match: (c) => candidateStatus(db, c) === "In interview" },
          { label: "Offered", match: (c) => candidateStatus(db, c) === "Offered" },
          { label: "Talent Pool", match: (c) => c.inTalentPool && !c.archived },
          { label: "Archived", match: (c) => c.archived },
        ]}
        bulk={(ids, clear) => (
          <button
            type="button"
            className={buttonClass({ variant: "outline", size: "sm" })}
            onClick={() => {
              addToPool(ids);
              clear();
            }}
          >
            Add to talent pool
          </button>
        )}
      />
      {dialog}
    </>
  );
}
