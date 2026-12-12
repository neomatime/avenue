"use client";

import Link from "next/link";
import { ArrowRight, Briefcase, CalendarDays, FileText, Handshake, Plus, UserCheck, Users } from "lucide-react";
import type { CSSProperties } from "react";
import { buttonClass } from "@avenue/ui";
import { Kpis, PageHeader, Panel, Person, Status, Timeline } from "@/components/ui/page";
import { CountUp, Reveal } from "@/components/ui/motion";
import { formatDate, formatLongDate } from "@/lib/format";
import { TODAY } from "@/lib/mock-data/seed";
import { funnel, headline } from "@/lib/mock-services/analytics";
import { candidateOf, fullName, roleOf } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

const more = (href: string, label: string) => (
  <Link href={href} className="inline-flex min-h-6 items-center gap-1 text-sm font-semibold text-blue hover:underline">
    {label} <ArrowRight aria-hidden="true" className="size-3.5" />
  </Link>
);

export function Overview() {
  const { db, user, role } = useStore();
  const figures = headline(db);
  const stages = funnel(db);
  const most = Math.max(1, ...stages.map((s) => s.current));
  const upcoming = db.interviews.filter((i) => i.date >= TODAY && i.status !== "Cancelled" && i.status !== "Completed").sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`)).slice(0, 4);
  const recent = [...db.applications].sort((a, b) => b.appliedAt.localeCompare(a.appliedAt)).slice(0, 5);
  const closing = db.opportunities.filter((o) => o.status === "Published").sort((a, b) => a.closingDate.localeCompare(b.closingDate)).slice(0, 4);
  const attention = [
    { count: db.applications.filter((a) => a.stage === "Submitted").length, label: "new applications to screen", href: "/applications" },
    { count: db.offers.filter((o) => o.status === "Pending Approval").length, label: "offers waiting for approval", href: "/offers" },
    { count: db.opportunities.filter((o) => o.status === "In Review").length, label: "opportunities in review", href: "/opportunities" },
    { count: db.assessments.filter((a) => a.status === "Expired").length, label: "expired assessments", href: "/assessments" },
  ].filter((item) => item.count);
  const limited = role === "interviewer";

  return (
    <>
      <PageHeader
        title="Overview"
        description={`Welcome, ${user.name.split(" ")[0]}. ${formatLongDate(TODAY)}.`}
        actions={
          !limited && (
            <Link href="/opportunities/create" className={buttonClass()}>
              <Plus aria-hidden="true" className="size-4" /> Create Opportunity
            </Link>
          )
        }
      />
      {!limited && (
        <Kpis
          items={[
            { icon: Briefcase, value: figures.vacancies, label: "Active vacancies", href: "/opportunities" },
            { icon: FileText, value: figures.applications, label: "Total applications", href: "/applications" },
            { icon: Users, value: figures.pipeline, label: "Candidates in pipeline", href: "/applications/kanban" },
            { icon: CalendarDays, value: figures.interviews, label: "Interviews scheduled", href: "/interviews" },
            { icon: Handshake, value: figures.offers, label: "Offers issued", href: "/offers" },
            { icon: UserCheck, value: figures.placements, label: "Placements", href: "/placements" },
          ]}
        />
      )}
      <div className="grid gap-4 xl:grid-cols-3">
        {!limited && (
          <Panel title="Recruitment pipeline" action={more("/applications/kanban", "Open board")} className="xl:col-span-2">
            <Reveal as="ul" className="space-y-2.5">
              {stages.map((s, i) => (
                <li key={s.stage} style={{ "--i": i } as CSSProperties} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 text-sm">
                  <span>{s.stage}</span>
                  <span aria-hidden="true" className="h-2.5 rounded-full bg-ice-soft">
                    <span className="grow-x block h-full rounded-full bg-blue" style={{ width: `${(s.current / most) * 100}%` }} />
                  </span>
                  <span className="text-right font-semibold">
                    <CountUp value={s.current} />
                  </span>
                </li>
              ))}
            </Reveal>
          </Panel>
        )}
        <Panel title="Upcoming interviews" action={more("/interviews", "Calendar")} className={limited ? "xl:col-span-3" : ""}>
          <ul className="divide-y divide-line">
            {upcoming.map((interview) => {
              const application = db.applications.find((a) => a.id === interview.applicationId)!;
              return (
                <li key={interview.id} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                  <Person name={fullName(candidateOf(db, application))} detail={`${formatDate(interview.date)}, ${interview.start}`} href={`/interviews/${interview.id}`} />
                  <Status value={interview.status} />
                </li>
              );
            })}
          </ul>
        </Panel>
        {!limited && (
          <>
            <Panel title="Recent applications" action={more("/applications", "View all")} className="xl:col-span-2">
              <ul className="divide-y divide-line">
                {recent.map((application) => (
                  <li key={application.id} className="flex flex-wrap items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                    <Person name={fullName(candidateOf(db, application))} detail={roleOf(db, application).title} href={`/applications/${application.id}`} />
                    <span className="flex items-center gap-3 text-xs text-muted">
                      {formatDate(application.appliedAt)}
                      <Status value={application.stage} />
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="Needs attention">
              {attention.length ? (
                <ul className="space-y-2 text-sm">
                  {attention.map((item) => (
                    <li key={item.label}>
                      <Link href={item.href} className="flex items-center gap-3 rounded-md bg-ice-soft px-3 py-2 hover:bg-ice">
                        <span className="text-xl font-semibold text-navy">
                          <CountUp value={item.count} />
                        </span>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">Nothing is waiting on you.</p>
              )}
            </Panel>
            <Panel title="Closing soon" action={more("/opportunities", "Opportunities")} className="xl:col-span-2">
              <ul className="divide-y divide-line text-sm">
                {closing.map((role) => (
                  <li key={role.id} className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
                    <Link href={`/opportunities/${role.id}`} className="font-semibold text-navy hover:underline">
                      {role.title}
                    </Link>
                    <span className="text-xs text-muted">
                      {role.location} · closes {formatDate(role.closingDate)}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="Recent activity">
              <Timeline items={db.audit.slice(0, 4).map((a) => ({ at: formatDate(a.at), text: `${a.action}: ${a.record}`, by: a.user }))} />
            </Panel>
          </>
        )}
      </div>
    </>
  );
}
