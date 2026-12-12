"use client";

import { cn } from "@avenue/ui";
import { ArrowRight, Bell, Bookmark, FileText, Folder, House, ShieldCheck, User, Video } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Avatar } from "@/components/candidate/avatar";
import { PageHero } from "@/components/layout/page-hero";
import { accountLinks } from "@/components/navigation/account-links";
import { useDemo } from "@/features/demo-state";
import { DEMO_TODAY } from "@/lib/mock-data/opportunities";
import { activeApplications, awaitingReply } from "@/lib/profile";

const icons = { overview: House, applications: FileText, saved: Bookmark, profile: User, documents: Folder, notifications: Bell, privacy: ShieldCheck, meetings: Video };

/** Candidate self-service frame. This is not an HR or recruiter dashboard. */
export function AccountShell({ title, text, crumb, children }: { title: string; text: string; crumb: string; children: ReactNode }) {
  const pathname = usePathname();
  const { profile, applications, meetings } = useDemo();
  const waiting = awaitingReply(meetings, applications, DEMO_TODAY);
  const active = activeApplications(applications).length;

  return (
    <>
      <PageHero crumbs={[{ label: "My Account", href: "/account/overview" }, { label: crumb }]} title={title} text={text} image="/images/hero-saved.webp" />
      <div className="account-frame container-page grid items-start gap-8 py-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <div style={{ viewTransitionName: "app-aside" }} className="min-w-0 lg:border-r lg:border-line lg:pr-6">
          <div className="mb-5 hidden items-center gap-4 border-b border-line pb-5 lg:flex">
            <Avatar profile={profile} size={72} />
            <div>
              <p className="font-semibold">
                {profile.firstName} {profile.lastName}
              </p>
              <p className="text-sm text-muted">Candidate</p>
              <Link href="/account/profile" className="inline-flex min-h-6 items-center gap-1 text-sm text-blue">
                View Profile <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            </div>
          </div>
          <nav aria-label="My account">
            <ul className="fade-right flex gap-1 overflow-x-auto pb-2 lg:block lg:space-y-1 lg:pb-0">
              {accountLinks.map(({ label, href, icon }) => {
                const Icon = icons[icon];
                const current = pathname.startsWith(href);
                return (
                  <li key={href} className="shrink-0">
                    <Link href={href} aria-current={current ? "page" : undefined} className={cn("nudge flex min-h-11 items-center gap-3 whitespace-nowrap rounded-lg px-3 text-sm transition-colors duration-300", current ? "bg-ice font-semibold" : "hover:bg-ice-soft")}>
                      <Icon aria-hidden="true" className="size-4.5" />
                      {label}
                      {icon === "applications" && <span className="ml-auto rounded-full bg-ice px-2 text-xs">{active}</span>}
                      {icon === "meetings" && waiting > 0 && <span className="ml-auto rounded-full bg-ice px-2 text-xs">{waiting}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
        <div className="stagger min-w-0">
          <p className="mb-4 text-xs text-muted">Demonstration account with fictional data. Changes last until you reload.</p>
          {children}
        </div>
      </div>
    </>
  );
}
