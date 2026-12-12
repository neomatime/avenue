"use client";

import { useState } from "react";
import { Briefcase, CalendarDays, Clock, Download, FileText, Gauge, Handshake, Timer, Trophy, UserCheck, Users } from "lucide-react";
import { Alert, Checkbox, DatePicker, Select, buttonClass } from "@avenue/ui";
import { BarList, ColumnChart } from "@/components/ui/charts";
import { downloadText, toCsv } from "@/components/ui/controls";
import { Kpis, PageHeader, Panel } from "@/components/ui/page";
import { formatDate, percent } from "@/lib/format";
import { TODAY, addDays, departments } from "@/lib/mock-data/seed";
import { sources, type Db } from "@/lib/mock-data/types";
import { average, funnel, headline, sourcePerformance, timeToHire, weeklyApplications } from "@/lib/mock-services/analytics";
import { candidateOf, fullName, log, roleOf } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

const crumbs = (label: string) => [{ label: "Reporting & Insights", href: "/insights" }, { label }];
const shortDay = (iso: string) => formatDate(iso).slice(0, 6);
const table = "w-full min-w-[32rem] text-left text-sm";
const head = "border-b border-line text-xs uppercase tracking-wider text-navy";

export function AnalyticsOverview() {
  const { db } = useStore();
  const figures = headline(db);
  const byDepartment = departments
    .map((label) => ({ label, value: db.applications.filter((a) => roleOf(db, a).department === label).length }))
    .sort((a, b) => b.value - a.value);
  return (
    <>
      <PageHeader crumbs={crumbs("Overview")} title="Analytics Overview" description="Recruitment performance, worked out from the demonstration records." />
      <Kpis
        items={[
          { icon: FileText, value: figures.applications, label: "Total applications" },
          { icon: Briefcase, value: figures.vacancies, label: "Active vacancies" },
          { icon: Users, value: figures.pipeline, label: "Candidates in pipeline" },
          { icon: CalendarDays, value: figures.interviews, label: "Interviews scheduled" },
          { icon: Handshake, value: figures.offers, label: "Offers issued" },
          { icon: UserCheck, value: figures.placements, label: "Placements" },
        ]}
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Applications received by week">
          <ColumnChart caption="Applications received by week ending" unit="Applications" data={weeklyApplications(db).map((w) => ({ label: shortDay(w.label), value: w.value }))} />
        </Panel>
        <Panel title="Applications by department">
          <BarList caption="Applications by department" unit="Applications" data={byDepartment} />
        </Panel>
      </div>
    </>
  );
}

export function PipelineAnalytics() {
  const { db } = useStore();
  const [department, setDepartment] = useState("");
  const scoped: Db = department ? { ...db, applications: db.applications.filter((a) => roleOf(db, a).department === department) } : db;
  const stages = funnel(scoped);
  return (
    <>
      <PageHeader
        crumbs={crumbs("Pipeline Analytics")}
        title="Pipeline Analytics"
        description="How far applications get, and where they drop away."
        actions={
          <Select label="Department" hideLabel className="w-56" value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="">All departments</option>
            {departments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </Select>
        }
      />
      <div className="grid gap-4 2xl:grid-cols-2">
        <Panel title="Applications reaching each stage">
          <BarList caption="Applications reaching each stage" unit="Applications" data={stages.map((s) => ({ label: s.stage, value: s.count }))} />
        </Panel>
        <Panel title="Stage conversion">
          <div role="region" aria-label="Stage conversion table" tabIndex={0} className="overflow-x-auto">
            <table className={table}>
              <thead>
                <tr className={head}>
                  <th className="py-2">Stage</th>
                  <th className="py-2 text-right">Reached</th>
                  <th className="py-2 text-right">There now</th>
                  <th className="py-2 text-right">From previous stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {stages.map((s, i) => (
                  <tr key={s.stage}>
                    <th scope="row" className="py-2 font-medium">
                      {s.stage}
                    </th>
                    <td className="py-2 text-right tabular-nums">{s.count}</td>
                    <td className="py-2 text-right tabular-nums">{s.current}</td>
                    <td className="py-2 text-right tabular-nums">{i ? `${s.conversion}%` : "Start"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  );
}

export function SourcePerformance() {
  const { db } = useStore();
  const rows = sourcePerformance(db);
  const top = [...rows].sort((a, b) => b.applications - a.applications)[0]!;
  const best = [...rows].sort((a, b) => b.hireRate - a.hireRate)[0]!;
  return (
    <>
      <PageHeader crumbs={crumbs("Source Performance")} title="Source Performance" description="Where applications come from and which sources lead to hires." />
      <Kpis
        items={[
          { icon: FileText, value: db.applications.length, label: "Applications" },
          { icon: Trophy, value: top.source, label: "Largest source" },
          { icon: Gauge, value: `${best.hireRate}%`, label: `Best hire rate: ${best.source}` },
          { icon: UserCheck, value: rows.reduce((sum, r) => sum + r.hired, 0), label: "Hires" },
        ]}
      />
      <div className="grid gap-4 2xl:grid-cols-2">
        <Panel title="Applications by source">
          <BarList caption="Applications by source" unit="Applications" data={rows.map((r) => ({ label: r.source, value: r.applications, note: `${percent(r.applications, db.applications.length)}%` }))} />
        </Panel>
        <Panel title="Source performance">
          <div role="region" aria-label="Source performance table" tabIndex={0} className="overflow-x-auto">
            <table className={table}>
              <thead>
                <tr className={head}>
                  <th className="py-2">Source</th>
                  <th className="py-2 text-right">Applications</th>
                  <th className="py-2 text-right">Shortlisted</th>
                  <th className="py-2 text-right">Hired</th>
                  <th className="py-2 text-right">Hire rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.source}>
                    <th scope="row" className="py-2 font-medium">
                      {r.source}
                    </th>
                    <td className="py-2 text-right tabular-nums">{r.applications}</td>
                    <td className="py-2 text-right tabular-nums">{r.shortlisted}</td>
                    <td className="py-2 text-right tabular-nums">{r.hired}</td>
                    <td className="py-2 text-right tabular-nums">{r.hireRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  );
}

export function TimeToHire() {
  const { db } = useStore();
  const hires = timeToHire(db).sort((a, b) => a.accepted.localeCompare(b.accepted));
  const all = hires.map((h) => h.days);
  const months = [...new Set(hires.map((h) => h.accepted.slice(0, 7)))];
  const monthName = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
  const byDepartment = departments
    .map((label) => ({ label, value: average(hires.filter((h) => h.department === label).map((h) => h.days)) }))
    .filter((d) => d.value);
  return (
    <>
      <PageHeader crumbs={crumbs("Time to Hire")} title="Time to Hire" description="Days from application to accepted offer." />
      <Kpis
        items={[
          { icon: Clock, value: `${average(all)} days`, label: "Average time to hire" },
          { icon: Timer, value: `${all.length ? Math.min(...all) : 0} days`, label: "Fastest hire" },
          { icon: CalendarDays, value: `${all.length ? Math.max(...all) : 0} days`, label: "Longest hire" },
          { icon: UserCheck, value: all.length, label: "Accepted offers" },
        ]}
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Average days by month of acceptance">
          <ColumnChart caption="Average days to hire by month of acceptance" unit="Days" data={months.map((m) => ({ label: monthName.format(new Date(`${m}-01T00:00:00Z`)), value: average(hires.filter((h) => h.accepted.startsWith(m)).map((h) => h.days)) }))} />
        </Panel>
        <Panel title="Average days by department">
          <BarList caption="Average days to hire by department" unit="Days" data={byDepartment} />
        </Panel>
      </div>
    </>
  );
}

const reports: { id: string; name: string; rows: (db: Db, from: string, to: string, department: string) => unknown[][] }[] = [
  {
    id: "applications",
    name: "Applications",
    rows: (db, from, to, department) => [
      ["Reference", "Candidate", "Opportunity", "Department", "Applied", "Stage", "Source"],
      ...db.applications.filter((a) => a.appliedAt >= from && a.appliedAt <= to && (!department || roleOf(db, a).department === department)).map((a) => [a.ref, fullName(candidateOf(db, a)), roleOf(db, a).title, roleOf(db, a).department, a.appliedAt, a.stage, a.source]),
    ],
  },
  {
    id: "opportunities",
    name: "Opportunities",
    rows: (db, from, to, department) => [
      ["Reference", "Title", "Department", "Location", "Status", "Created", "Closing"],
      ...db.opportunities.filter((o) => o.createdAt >= from && o.createdAt <= to && (!department || o.department === department)).map((o) => [o.ref, o.title, o.department, o.location, o.status, o.createdAt, o.closingDate]),
    ],
  },
  {
    id: "sources",
    name: "Source performance",
    rows: (db, from, to, department) => {
      const scoped = { ...db, applications: db.applications.filter((a) => a.appliedAt >= from && a.appliedAt <= to && (!department || roleOf(db, a).department === department)) };
      return [["Source", "Applications", "Shortlisted", "Hired", "Hire rate %"], ...sources.map((s) => sourcePerformance(scoped).find((r) => r.source === s)!).map((r) => [r.source, r.applications, r.shortlisted, r.hired, r.hireRate])];
    },
  },
];

export function ExportReports() {
  const { db, run } = useStore();
  const [reportId, setReportId] = useState(reports[0]!.id);
  const [from, setFrom] = useState(addDays(TODAY, -90));
  const [to, setTo] = useState(TODAY);
  const [department, setDepartment] = useState("");
  const [format, setFormat] = useState("CSV");
  const [headers, setHeaders] = useState(true);
  const [done, setDone] = useState("");
  const report = reports.find((r) => r.id === reportId)!;
  const rows = report.rows(db, from, to, department);
  const count = rows.length - 1;

  const create = () => {
    if (format === "CSV") downloadText(`${report.id}-${from}-to-${to}.csv`, toCsv(headers ? rows : rows.slice(1)));
    const text = format === "CSV" ? `${report.name} report downloaded: ${count} rows of fictional data.` : `${report.name} as ${format} is simulated: no file is produced. CSV downloads a real file.`;
    setDone(text);
    run((s, actor) => log(s, actor, "Reporting", "Exported report", report.name, format));
  };

  return (
    <>
      <PageHeader crumbs={crumbs("Export Reports")} title="Export Reports" description="Choose a report, a date range and a format." />
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <Panel title="Report">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Report" value={reportId} onChange={(e) => setReportId(e.target.value)}>
              {reports.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </Select>
            <Select label="Department" value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="">All departments</option>
              {departments.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </Select>
            <DatePicker id="report-from" label="From" value={from} onChange={setFrom} min={addDays(TODAY, -365)} max={to} />
            <DatePicker id="report-to" label="To" value={to} onChange={setTo} min={from} max={TODAY} />
            <Select label="Format" value={format} onChange={(e) => setFormat(e.target.value)}>
              {["CSV", "Excel (.xlsx)", "PDF"].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </Select>
            <Checkbox className="self-end pb-3" name="headers" checked={headers} onChange={(e) => setHeaders(e.target.checked)}>
              Include column headings
            </Checkbox>
          </div>
        </Panel>
        <Panel title="Summary">
          <p className="text-sm">
            <strong>{report.name}</strong> from {formatDate(from)} to {formatDate(to)}
          </p>
          <p className="mt-1 text-sm text-muted">
            {count} rows · {department || "All departments"} · {format}
          </p>
          <button type="button" disabled={!count} onClick={create} className={buttonClass({ className: "mt-3 w-full" })}>
            <Download aria-hidden="true" className="size-4" /> Export report
          </button>
          {done && (
            <Alert tone="success" className="mt-3">
              {done}
            </Alert>
          )}
        </Panel>
      </div>
    </>
  );
}
