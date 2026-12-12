"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, CalendarPlus, CheckCircle2, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { buttonClass, cn } from "@avenue/ui";
import { DataTable } from "@/components/ui/data-table";
import { Kpis, PageHeader, Panel, Person, Status } from "@/components/ui/page";
import { formatDate, formatLongDate } from "@/lib/format";
import { TODAY, addDays } from "@/lib/mock-data/seed";
import type { Interview } from "@/lib/mock-data/types";
import { candidateOf, fullName, roleOf } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

type View = "month" | "week" | "day" | "upcoming";
const views: [View, string][] = [["month", "Month"], ["week", "Week"], ["day", "Day"], ["upcoming", "Upcoming"]];
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monday = (iso: string) => addDays(iso, -((new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7));
const shiftMonth = (iso: string, by: number) => {
  const d = new Date(`${iso.slice(0, 7)}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + by);
  return d.toISOString().slice(0, 10);
};
const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

const tone: Record<Interview["status"], string> = {
  Scheduled: "border-blue bg-ice",
  Pending: "border-warning bg-warning-soft",
  Completed: "border-success bg-success-soft",
  Cancelled: "border-line-strong bg-canvas line-through",
};

export function InterviewCalendar() {
  const { db } = useStore();
  const [view, setView] = useState<View>("week");
  const [cursor, setCursor] = useState(TODAY);
  const details = (interview: Interview) => {
    const application = db.applications.find((a) => a.id === interview.applicationId)!;
    return { name: fullName(candidateOf(db, application)), role: roleOf(db, application).title };
  };
  const ordered = [...db.interviews].sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
  const on = (date: string) => ordered.filter((i) => i.date === date);
  const upcoming = ordered.filter((i) => i.date >= TODAY && (i.status === "Scheduled" || i.status === "Pending"));

  const first = `${cursor.slice(0, 7)}-01`;
  const gridStart = monday(first);
  const lastDay = addDays(shiftMonth(first, 1), -1);
  const cells = Array.from({ length: Math.ceil((Date.parse(lastDay) - Date.parse(gridStart)) / 86_400_000 / 7 + 1 / 7) * 7 }, (_, i) => addDays(gridStart, i));
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday(cursor), i));
  const heading = view === "month" ? monthName.format(new Date(`${first}T00:00:00Z`)) : view === "week" ? `${formatDate(week[0]!)} to ${formatDate(week[6]!)}` : view === "day" ? formatLongDate(cursor) : "Upcoming interviews";
  const step = (by: number) => setCursor(view === "month" ? shiftMonth(cursor, by) : addDays(cursor, view === "week" ? by * 7 : by));

  const chip = (interview: Interview, long?: boolean) => {
    const { name, role } = details(interview);
    return (
      <Link key={interview.id} href={`/interviews/${interview.id}`} className={cn("block rounded-md border-l-2 px-2 py-1 text-xs hover:brightness-95", tone[interview.status])} aria-label={`${name}, ${interview.type}, ${formatDate(interview.date)} ${interview.start}, ${interview.status}`}>
        <span className="block font-semibold">
          {interview.start} {long ? name : name.split(" ")[0]}
        </span>
        {long && (
          <span className="block text-muted">
            {interview.type} · {role}
          </span>
        )}
      </Link>
    );
  };

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Interviews" }]}
        title="Interviews"
        description="Schedule interviews and keep track of feedback."
        actions={
          <Link href="/interviews/schedule" className={buttonClass()}>
            <CalendarPlus aria-hidden="true" className="size-4" /> Schedule Interview
          </Link>
        }
      />
      <Kpis
        items={[
          { icon: CalendarDays, value: upcoming.length, label: "Scheduled interviews" },
          { icon: Clock, value: on(TODAY).filter((i) => i.status !== "Cancelled").length, label: "Today" },
          { icon: CheckCircle2, value: db.interviews.filter((i) => i.status === "Completed").length, label: "Completed" },
          { icon: CalendarPlus, value: db.interviews.filter((i) => i.status === "Pending").length, label: "Awaiting confirmation" },
        ]}
      />

      <Panel className="mb-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {view !== "upcoming" && (
              <>
                <button type="button" aria-label={`Previous ${view}`} onClick={() => step(-1)} className="inline-flex size-10 items-center justify-center rounded-md border border-line hover:bg-ice-soft">
                  <ChevronLeft aria-hidden="true" className="size-4" />
                </button>
                <button type="button" aria-label={`Next ${view}`} onClick={() => step(1)} className="inline-flex size-10 items-center justify-center rounded-md border border-line hover:bg-ice-soft">
                  <ChevronRight aria-hidden="true" className="size-4" />
                </button>
                <button type="button" onClick={() => setCursor(TODAY)} className={buttonClass({ variant: "outline", size: "sm", className: "min-h-10" })}>
                  Today
                </button>
              </>
            )}
            <h2 className="ml-2 text-base text-navy" aria-live="polite">
              {heading}
            </h2>
          </div>
          <div role="group" aria-label="Calendar view" className="flex rounded-md border border-line p-0.5">
            {views.map(([id, label]) => (
              <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className={cn("min-h-9 rounded px-3 text-sm font-medium", view === id ? "bg-navy text-white" : "hover:bg-ice-soft")}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {view === "month" && (
          <div role="region" aria-label="Month calendar" tabIndex={0} className="overflow-x-auto">
            <div className="grid min-w-[44rem] grid-cols-7 gap-px overflow-hidden rounded-md border border-line bg-line">
              {weekdays.map((day) => (
                <p key={day} className="bg-canvas px-2 py-1.5 text-xs font-semibold text-muted">
                  {day}
                </p>
              ))}
              {cells.map((date) => (
                <div key={date} className={cn("min-h-24 space-y-1 bg-white p-1.5", date.slice(0, 7) !== cursor.slice(0, 7) && "bg-canvas")}>
                  <button
                    type="button"
                    aria-label={`Open ${formatLongDate(date)}`}
                    onClick={() => {
                      setCursor(date);
                      setView("day");
                    }}
                    className={cn("inline-flex size-6 items-center justify-center rounded-full text-xs", date === TODAY ? "bg-navy font-semibold text-white" : "hover:bg-ice-soft")}
                  >
                    {Number(date.slice(8))}
                  </button>
                  {on(date).map((i) => chip(i))}
                </div>
              ))}
            </div>
          </div>
        )}

        {view === "week" && (
          <div className="grid gap-2 md:grid-cols-7">
            {week.map((date, i) => (
              <div key={date} className={cn("min-w-0 rounded-md border border-line p-2", date === TODAY && "border-blue bg-ice-soft/60", !on(date).length && "max-md:hidden")}>
                <p className="mb-2 text-xs font-semibold text-muted">
                  {weekdays[i]} {Number(date.slice(8))}
                </p>
                <div className="space-y-1.5 md:min-h-48">{on(date).map((interview) => chip(interview, true))}</div>
              </div>
            ))}
            {!week.some((date) => on(date).length) && <p className="text-sm text-muted md:hidden">No interviews this week.</p>}
          </div>
        )}

        {view === "day" && <div className="space-y-2">{on(cursor).length ? on(cursor).map((i) => chip(i, true)) : <p className="py-8 text-center text-sm text-muted">No interviews on this day.</p>}</div>}

        {view === "upcoming" && (
          <ul className="divide-y divide-line">
            {upcoming.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
                <Person name={details(i).name} detail={`${details(i).role} · ${i.type}`} href={`/interviews/${i.id}`} />
                <span className="flex items-center gap-3">
                  {formatDate(i.date)}, {i.start} to {i.end}
                  <Status value={i.status} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <h2 className="mb-2 text-base text-navy">All interviews</h2>
      <DataTable
        label="Interviews"
        noun="interviews"
        rows={db.interviews}
        getId={(i) => i.id}
        searchText={(i) => `${details(i).name}|${details(i).role}|${i.type}`}
        searchPlaceholder="Search by candidate or role…"
        initialSort={{ id: "date", down: true }}
        filters={[{ id: "status", label: "Statuses", options: ["Scheduled", "Pending", "Completed", "Cancelled"], match: (i, v) => i.status === v }]}
        columns={[
          { id: "candidate", header: "Candidate", sort: (i) => details(i).name, cell: (i) => <Person name={details(i).name} detail={details(i).role} href={`/interviews/${i.id}`} /> },
          { id: "type", header: "Type", sort: (i) => i.type, cell: (i) => i.type },
          { id: "date", header: "Date and time", sort: (i) => `${i.date}${i.start}`, cell: (i) => <span className="whitespace-nowrap">{formatDate(i.date)}, {i.start}</span> },
          { id: "format", header: "Format", cell: (i) => i.format },
          { id: "panel", header: "Panel", cell: (i) => `${i.panelIds.length} people` },
          { id: "status", header: "Status", sort: (i) => i.status, cell: (i) => <Status value={i.status} /> },
        ]}
      />
    </>
  );
}
