"use client";

import Link from "next/link";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { buttonClass, cn } from "@avenue/ui";
import { CountUp } from "@/components/ui/motion";
import { initials } from "@/lib/format";

export function PageHeader({ crumbs = [], title, description, actions }: { crumbs?: { label: string; href?: string }[]; title: string; description?: ReactNode; actions?: ReactNode }) {
  useEffect(() => {
    document.title = `${title} | AVENUE Talent`;
  }, [title]);
  return (
    <div className="mb-5">
      {crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-1.5">
          <ol className="flex flex-wrap items-center gap-2 text-xs">
            {crumbs.map((crumb, i) => (
              <li key={crumb.label} className="flex items-center gap-2">
                {i > 0 && (
                  <span aria-hidden="true" className="text-muted">
                    /
                  </span>
                )}
                {crumb.href ? (
                  <Link href={crumb.href} className="text-blue hover:underline">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="font-medium">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-3xl text-navy sm:text-4xl">{title}</h1>
          {description && <p className="mt-1 max-w-3xl text-sm text-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function Panel({ title, action, className, bodyClass, children }: { title?: ReactNode; action?: ReactNode; className?: string; bodyClass?: string; children: ReactNode }) {
  return (
    <section className={cn("min-w-0 rounded-lg border border-line bg-white", className)}>
      {title && (
        <header className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
          <h2 className="text-base text-navy">{title}</h2>
          {action}
        </header>
      )}
      <div className={cn("p-4", bodyClass)}>{children}</div>
    </section>
  );
}

export type Kpi = { icon: LucideIcon; value: ReactNode; label: string; note?: string; href?: string };

export function Kpis({ items }: { items: Kpi[] }) {
  return (
    <ul className={cn("stagger mb-4 grid gap-3 sm:grid-cols-2", items.length === 6 ? "lg:grid-cols-3 2xl:grid-cols-6" : items.length === 5 ? "lg:grid-cols-5" : "xl:grid-cols-4")}>
      {items.map(({ icon: Icon, value, label, note, href }) => {
        const inner = (
          <>
            <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-ice-soft text-blue">
              <Icon aria-hidden="true" strokeWidth={1.6} className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-2xl font-semibold leading-tight text-navy">
                <CountUp value={value} />
              </span>
              <span className="block text-xs text-muted">{label}</span>
              {note && <span className="block text-[0.6875rem] text-muted">{note}</span>}
            </span>
          </>
        );
        const box = "flex h-full items-center gap-3 rounded-lg border border-line bg-white px-4 py-3";
        return (
          <li key={label}>
            {href ? (
              <Link href={href} className={cn(box, "kpi-link hover:border-pale hover:bg-ice-soft/50")}>
                {inner}
              </Link>
            ) : (
              <div className={box}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const tones = {
  green: "bg-success-soft text-success",
  blue: "bg-ice text-navy",
  amber: "bg-warning-soft text-warning",
  red: "bg-danger-soft text-danger",
  grey: "bg-canvas text-muted ring-1 ring-line",
};

const statusTones: Record<string, keyof typeof tones> = {
  Published: "green", Active: "green", Completed: "green", Accepted: "green", Hired: "green", Connected: "green", Granted: "green", Started: "green", Advance: "green", Progress: "green",
  "In Review": "blue", Scheduled: "blue", Screening: "blue", Shortlisted: "blue", Interview: "blue", "In Progress": "blue", Issued: "blue", Approved: "blue", Onboarding: "blue", Submitted: "blue",
  Draft: "amber", Pending: "amber", "Pending Approval": "amber", Assessment: "amber", Offer: "amber", Expiring: "amber", "Pre-boarding": "amber", Hold: "amber", Medium: "amber",
  Rejected: "red", Declined: "red", Cancelled: "red", Expired: "red", Suspended: "red", Withdrawn: "grey", High: "red",
  Closed: "grey", Archived: "grey", "Not Started": "grey", "Not connected": "grey", Low: "grey",
};

export function Status({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[statusTones[value] ?? "grey"], className)}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {value}
    </span>
  );
}

const sizes = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-20 text-2xl" };

/** Initials only: the demonstration never shows photographs of people. */
export function Avatar({ name, size = "sm" }: { name: string; size?: keyof typeof sizes }) {
  return (
    <span aria-hidden="true" className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-ice font-semibold text-navy", sizes[size])}>
      {initials(name)}
    </span>
  );
}

export function Person({ name, detail, href }: { name: string; detail?: ReactNode; href?: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <Avatar name={name} />
      <span className="min-w-0">
        {href ? (
          <Link href={href} className="block truncate font-semibold text-navy hover:underline">
            {name}
          </Link>
        ) : (
          <span className="block truncate font-semibold text-navy">{name}</span>
        )}
        {detail && <span className="block truncate text-xs text-muted">{detail}</span>}
      </span>
    </span>
  );
}

/** Label and value pairs. */
export function Facts({ items, className }: { items: [string, ReactNode][]; className?: string }) {
  return (
    <dl className={cn("divide-y divide-line text-sm", className)}>
      {items.map(([label, value]) => (
        <div key={label} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 py-2 first:pt-0 last:pb-0">
          <dt className="text-muted">{label}</dt>
          <dd className="text-right font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Timeline({ items }: { items: { at: string; text: string; by?: string }[] }) {
  if (!items.length) return <p className="text-sm text-muted">Nothing recorded yet.</p>;
  return (
    <ol className="space-y-3 border-l border-line pl-4 text-sm">
      {items.map((item, i) => (
        <li key={i} className="relative">
          <span aria-hidden="true" className="absolute -left-[1.3rem] top-1.5 size-2 rounded-full bg-blue" />
          <span className="block font-medium">{item.text}</span>
          <span className="block text-xs text-muted">
            {item.at}
            {item.by && ` · ${item.by}`}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function NotFound({ what, href, back }: { what: string; href: string; back: string }) {
  return (
    <div className="rounded-lg border border-line bg-white p-10 text-center">
      <h1 className="text-3xl text-navy">{what} not found</h1>
      <p className="mt-2 text-sm text-muted">It may have been created before the page was reloaded. Demonstration records are not saved.</p>
      <Link href={href} className={buttonClass({ variant: "outline", className: "mt-5" })}>
        <ArrowLeft aria-hidden="true" className="size-4" /> {back}
      </Link>
    </div>
  );
}
