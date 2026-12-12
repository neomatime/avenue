"use client";

import { CountUp } from "@avenue/ui";
import { ArrowRight, Bookmark, FileText, Folder } from "lucide-react";
import Link from "next/link";
import { ApplicationRows } from "@/features/applications/application-list";
import { useDemo, useSaved } from "@/features/demo-state";
import { activeApplications } from "@/lib/profile";

export function Overview() {
  const { profile, applications, documents } = useDemo();
  const { saved } = useSaved();
  const summaries = [
    { label: "Active applications", value: activeApplications(applications).length, href: "/account/applications", icon: FileText },
    { label: "Saved Opportunities", value: Object.keys(saved).length, href: "/account/saved-opportunities", icon: Bookmark },
    { label: "My Documents", value: documents.length, href: "/account/documents", icon: Folder },
  ];

  return (
    <div className="space-y-8">
      <h2 className="text-3xl">Welcome back, {profile.firstName}</h2>
      <ul className="stagger grid gap-4 sm:grid-cols-3">
        {summaries.map(({ label, value, href, icon: Icon }) => (
          <li key={label}>
            <Link href={href} className="lift flex h-full items-center gap-4 rounded-lg border border-line bg-white p-5">
              <span className="flex size-11 items-center justify-center rounded-lg bg-ice-soft text-blue">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <span>
                <span className="block text-3xl font-light">
                  <CountUp value={value} />
                </span>
                <span className="text-sm text-muted">{label}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl">Recent applications</h2>
          <Link href="/account/applications" className="inline-flex min-h-6 items-center gap-2 text-sm font-semibold text-blue">
            View all <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <ApplicationRows applications={applications.slice(0, 3)} />
      </section>
    </div>
  );
}
