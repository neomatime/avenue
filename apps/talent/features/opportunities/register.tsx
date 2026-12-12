"use client";

import Link from "next/link";
import { Archive, ArchiveRestore, Briefcase, CalendarPlus, Eye, FileText, MapPin, Pencil, Plus, Radio, Star, Users } from "lucide-react";
import { buttonClass, cn } from "@avenue/ui";
import { ActionMenu, useConfirm, type Action } from "@/components/ui/controls";
import { DataTable, type Column, type Filter } from "@/components/ui/data-table";
import { Kpis, PageHeader, Status, type Kpi } from "@/components/ui/page";
import { formatDate } from "@/lib/format";
import { addDays, categories, departments, employmentTypes, locations, TODAY } from "@/lib/mock-data/seed";
import type { Opportunity } from "@/lib/mock-data/types";
import { applicationsFor, saveOpportunity, setOpportunityStatus, userName } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

export type View = "all" | "featured" | "recent" | "drafts" | "archived";

const titles: Record<View, [string, string]> = {
  all: ["All Opportunities", "Manage and track every job opportunity."],
  featured: ["Featured Opportunities", "Key vacancies promoted on AVENUE Careers."],
  recent: ["Recently Added", "Opportunities created in the last 14 days."],
  drafts: ["Drafts", "Unpublished opportunities you are still working on."],
  archived: ["Archived", "Opportunities that are no longer open for applications."],
};

const inView: Record<View, (o: Opportunity) => boolean> = {
  all: (o) => o.status !== "Archived",
  featured: (o) => o.featured && o.status === "Published",
  recent: (o) => o.status !== "Archived" && o.createdAt >= addDays(TODAY, -14),
  drafts: (o) => o.status === "Draft",
  archived: (o) => o.status === "Archived",
};

export function OpportunityRegister({ view }: { view: View }) {
  const { db, run } = useStore();
  const { ask, dialog } = useConfirm();
  const rows = db.opportunities.filter(inView[view]);
  const count = (id: string) => applicationsFor(db, id).length;
  const [title, description] = titles[view];

  const archive = (ids: string[], name: string, done?: () => void) =>
    ask({
      title: "Archive opportunity?",
      body: `${name} will stop accepting applications. You can restore it later.`,
      action: "Archive",
      onConfirm: () => {
        run((s, actor) => setOpportunityStatus(s, actor, ids, "Archived"), `${name} archived.`);
        done?.();
      },
    });
  const restore = (ids: string[], name: string) => run((s, actor) => setOpportunityStatus(s, actor, ids, "Draft"), `${name} restored as a draft.`);
  const feature = (o: Opportunity) => run((s, actor) => saveOpportunity(s, actor, { ...o, featured: !o.featured }), o.featured ? `${o.title} is no longer featured.` : `${o.title} is now featured.`);

  const actions = (o: Opportunity): Action[] => [
    { label: "View details", icon: Eye, href: `/opportunities/${o.id}` },
    { label: o.status === "Draft" ? "Continue editing" : "Edit", icon: Pencil, href: `/opportunities/create?edit=${o.id}` },
    ...(o.status === "Published" ? [{ label: o.featured ? "Remove from featured" : "Feature", icon: Star, onSelect: () => feature(o) }] : []),
    o.status === "Archived" ? { label: "Restore", icon: ArchiveRestore, onSelect: () => restore([o.id], o.title) } : { label: "Archive", icon: Archive, onSelect: () => archive([o.id], o.title) },
  ];

  const columns: Column<Opportunity>[] = [
    {
      id: "title",
      header: "Opportunity",
      sort: (o) => o.title,
      cell: (o) => (
        <span className="block min-w-44">
          <Link href={`/opportunities/${o.id}`} className="font-semibold text-navy hover:underline">
            {o.title}
          </Link>
          <span className="block text-xs text-muted">Ref: {o.ref}</span>
        </span>
      ),
    },
    { id: "department", header: "Department", sort: (o) => o.department, cell: (o) => <span className="block">{o.department}<span className="block text-xs text-muted">{o.category} · {o.employmentType}</span></span> },
    {
      id: "location",
      header: "Location",
      sort: (o) => o.location,
      cell: (o) => (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <MapPin aria-hidden="true" className="size-3.5 text-muted" />
          {o.location}
        </span>
      ),
    },
    { id: "applications", header: "Applications", sort: (o) => count(o.id), cell: (o) => <span className="rounded-full bg-ice-soft px-2.5 py-0.5 text-xs font-semibold">{count(o.id)}</span> },
    ...(view === "drafts"
      ? [{ id: "owner", header: "Owner", cell: (o: Opportunity) => userName(db, o.ownerId) }]
      : view === "archived"
        ? [{ id: "reason", header: "Archive reason", cell: (o: Opportunity) => o.archiveReason ?? "Not recorded" }]
        : [{ id: "status", header: "Status", sort: (o: Opportunity) => o.status, cell: (o: Opportunity) => <Status value={o.status} /> }]),
    {
      id: "published",
      header: view === "drafts" || view === "archived" ? "Last updated" : "Created",
      sort: (o) => (view === "drafts" || view === "archived" ? o.updatedAt : o.createdAt),
      cell: (o) => <span className="2xl:whitespace-nowrap">{formatDate(view === "drafts" || view === "archived" ? o.updatedAt : o.createdAt)}</span>,
    },
    { id: "closing", header: "Closing date", sort: (o) => o.closingDate, cell: (o) => <span className="2xl:whitespace-nowrap">{formatDate(o.closingDate)}</span> },
    {
      id: "actions",
      header: "Actions",
      cell: (o) =>
        view === "drafts" ? (
          <span className="flex items-center gap-2">
            <Link href={`/opportunities/create?edit=${o.id}`} className={buttonClass({ variant: "outline", size: "sm", className: "text-center 2xl:whitespace-nowrap" })}>
              Continue editing
            </Link>
            <ActionMenu label={`More actions for ${o.title}`} actions={actions(o)} />
          </span>
        ) : (
          <ActionMenu label={`Actions for ${o.title}`} actions={actions(o)} />
        ),
    },
  ];

  const filters: Filter<Opportunity>[] = [
    { id: "department", label: "Departments", options: departments, match: (o, v) => o.department === v },
    { id: "location", label: "Locations", options: locations, match: (o, v) => o.location === v },
    { id: "category", label: "Categories", options: categories, match: (o, v) => o.category === v },
    { id: "type", label: "Types", options: employmentTypes, match: (o, v) => o.employmentType === v },
  ];

  const total = rows.reduce((sum, o) => sum + count(o.id), 0);
  const kpis: Kpi[] = [
    { icon: view === "archived" ? Archive : Briefcase, value: rows.length, label: `${view === "all" ? "Total" : view === "featured" ? "Featured" : view === "recent" ? "Recently added" : view === "drafts" ? "Draft" : "Archived"} opportunities` },
    { icon: Users, value: total, label: "Applications" },
    view === "drafts"
      ? { icon: FileText, value: db.opportunities.filter((o) => o.status === "In Review").length, label: "Waiting for review" }
      : { icon: Radio, value: rows.filter((o) => o.status === "Published").length, label: "Published" },
    { icon: CalendarPlus, value: rows.filter((o) => o.createdAt >= addDays(TODAY, -7)).length, label: "Created this week" },
  ];

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Opportunities", href: view === "all" ? undefined : "/opportunities" }, { label: title }]}
        title={title}
        description={description}
        actions={
          <Link href="/opportunities/create" className={buttonClass()}>
            <Plus aria-hidden="true" className="size-4" /> Create Opportunity
          </Link>
        }
      />
      <Kpis items={kpis} />
      <DataTable
        key={view}
        label={title}
        noun="opportunities"
        rows={rows}
        columns={columns}
        getId={(o) => o.id}
        searchText={(o) => `${o.title}|${o.ref}|${o.department}|${o.location}`}
        searchPlaceholder="Search by title, reference or department…"
        filters={filters}
        initialSort={{ id: "published", down: true }}
        tabs={
          view === "all"
            ? [
                { label: "All", match: () => true },
                { label: "Published", match: (o) => o.status === "Published" },
                { label: "In Review", match: (o) => o.status === "In Review" },
                { label: "Drafts", match: (o) => o.status === "Draft" },
                { label: "Closed", match: (o) => o.status === "Closed" },
              ]
            : undefined
        }
        bulk={(ids, clear) =>
          view === "archived" ? (
            <button
              type="button"
              className={cn(buttonClass({ variant: "outline", size: "sm" }))}
              onClick={() => {
                restore(ids, `${ids.length} opportunities`);
                clear();
              }}
            >
              Restore selected
            </button>
          ) : (
            <button type="button" className={buttonClass({ variant: "outline", size: "sm" })} onClick={() => archive(ids, `${ids.length} opportunities`, clear)}>
              Archive selected
            </button>
          )
        }
      />
      {dialog}
    </>
  );
}
