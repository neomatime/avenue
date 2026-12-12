"use client";

import { Overlay, buttonClass, cn, CountUp, useReveal } from "@avenue/ui";
import { ArrowRight, Award, Bookmark, Briefcase, Camera, Circle, CircleCheck, ExternalLink, FileText, GraduationCap, Info, Link2, Lock, Mail, MapPin, Pencil, Settings, Trash2, User, Video, Wrench } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/candidate/avatar";
import { LinkedInMark } from "@/features/candidate-auth/social-sign-in";
import { useDemo, useSaved } from "@/features/demo-state";
import { Documents } from "@/features/documents/documents";
import { DEMO_TODAY } from "@/lib/mock-data/opportunities";
import { activeApplications, awaitingReply, completion, currentJob, profileViews, type ProfileView } from "@/lib/profile";
import { DetailsDialog, LinksView, OverviewView, PreferencesView, SkillsView, useLink } from "./detail-views";
import { CertificationsView, EducationView, ExperienceView } from "./history-views";
import { Card, NotifyProvider, useNotify } from "./ui";

const icons = { overview: User, experience: Briefcase, education: GraduationCap, certifications: Award, skills: Wrench, documents: FileText, links: Link2, preferences: Settings };
const hrefFor = (view: ProfileView) => (view === "overview" ? "/account/profile" : `/account/profile?view=${view}`);

function PhotoDialog({ onClose }: { onClose: () => void }) {
  const { profile, setProfile } = useDemo();
  const notify = useNotify();
  const [error, setError] = useState("");

  const use = (avatar: string, message: string) => {
    if (profile.avatar.startsWith("blob:")) URL.revokeObjectURL(profile.avatar);
    setProfile((p) => ({ ...p, avatar }));
    notify(message);
    onClose();
  };

  return (
    <Overlay open onOpenChange={(open) => !open && onClose()} title="Profile photo" description="Optional. The picture stays in this browser tab and is not uploaded.">
      <div className="flex justify-center">
        <Avatar profile={profile} size={128} />
      </div>
      {error && (
        <p role="alert" className="mt-3 text-center text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <label className={buttonClass({ className: "cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue" })}>
          <Camera aria-hidden="true" className="size-4" /> Choose a photo
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 5 * 1024 * 1024) return setError("Use a JPG, PNG or WebP picture up to 5 MB.");
              use(URL.createObjectURL(file), "Photo updated.");
            }}
          />
        </label>
        {profile.avatar && (
          <button type="button" onClick={() => use("", "Photo removed.")} className={buttonClass({ variant: "outline" })}>
            <Trash2 aria-hidden="true" className="size-4" /> Remove photo
          </button>
        )}
      </div>
    </Overlay>
  );
}

function Hero() {
  const { profile, career, applications, documents, meetings } = useDemo();
  const waiting = awaitingReply(meetings, applications, DEMO_TODAY);
  const { saved } = useSaved();
  const [dialog, setDialog] = useState<"details" | "photo" | null>(null);
  const job = currentJob(career);
  const active = activeApplications(applications).length;
  const savedCount = Object.keys(saved).length;
  const quick = [
    { title: "My Applications", text: `${active} active application${active === 1 ? "" : "s"}`, href: "/account/applications", icon: GraduationCap },
    { title: "Saved Opportunities", text: `${savedCount} saved role${savedCount === 1 ? "" : "s"}`, href: "/account/saved-opportunities", icon: Bookmark },
    { title: "My Documents", text: documents.length ? "CV and supporting files" : "No files yet", href: "/account/documents", icon: FileText },
  ];

  return (
    <section aria-label="Profile summary" className="rounded-xl border border-line bg-white shadow-soft">
      <div className="relative isolate overflow-hidden rounded-t-xl bg-navy-deep px-5 py-6 text-white sm:px-8 lg:min-h-32 lg:pl-[17rem]">
        <div className="hero-image absolute inset-y-0 right-0 -z-10 w-full opacity-80 [mask-image:linear-gradient(to_right,transparent,black_55%)] sm:w-3/5">
          <Image src="/images/auth-architecture.webp" alt="" fill priority sizes="(min-width: 640px) 60vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="text-3xl font-light text-white sm:text-4xl">My Career Profile</h1>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-3 py-1 text-xs">
            <Lock aria-hidden="true" className="size-3.5" /> Private to employers
          </span>
        </div>
        <p className="mt-1 text-sm text-white/90">A single, reusable profile for your applications at AVENUE.</p>
      </div>

      <div className="relative px-5 pb-5 sm:px-8 lg:pl-[17rem]">
        <div className="relative -mt-4 mb-3 size-28 lg:absolute lg:-top-16 lg:left-10 lg:m-0 lg:size-48">
          <Avatar profile={profile} size={192} priority className="!size-full border-4 border-white shadow-raised" />
          <button type="button" onClick={() => setDialog("photo")} aria-label="Change profile photo" className="absolute bottom-0 right-0 flex size-11 items-center justify-center rounded-full border-2 border-white bg-navy text-white transition-colors duration-300 hover:bg-navy-deep lg:bottom-2 lg:right-2">
            <Camera aria-hidden="true" className="size-4.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4 lg:pt-4">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-3">
              <span className="text-3xl">
                {profile.firstName} {profile.lastName}
              </span>
              <span className="rounded-md bg-ice px-2.5 py-0.5 text-sm font-medium text-blue">Candidate</span>
            </p>
            <p className="mt-0.5">{job?.role ?? "No current role added"}</p>
            <ul className="mt-1 flex flex-wrap gap-x-6 text-sm text-muted">
              <li className="flex items-center gap-2">
                <MapPin aria-hidden="true" className="size-4" /> {profile.city}, {profile.country}
              </li>
              <li className="flex min-w-0 items-center gap-2 break-all">
                <Mail aria-hidden="true" className="size-4 shrink-0" /> {profile.email}
              </li>
            </ul>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/account/meetings" className={buttonClass()}>
              <Video aria-hidden="true" className="size-4" /> Meetings
              {waiting > 0 && (
                <span className="rounded-full bg-white px-2 text-xs font-semibold text-navy">
                  {waiting}
                  <span className="sr-only"> awaiting your reply</span>
                </span>
              )}
            </Link>
            <button type="button" onClick={() => setDialog("details")} className={buttonClass({ variant: "outline" })}>
              <Pencil aria-hidden="true" className="size-4" /> Edit Profile
            </button>
          </div>
        </div>

        <ul className="stagger mt-4 grid gap-3 md:grid-cols-3">
          {quick.map(({ title, text, href, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="lift flex h-full items-center gap-4 rounded-lg border border-line bg-white px-4 py-3">
                <Icon aria-hidden="true" className="size-6 shrink-0" strokeWidth={1.5} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-sm text-muted">{text}</span>
                </span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {dialog === "details" && <DetailsDialog onClose={() => setDialog(null)} />}
      {dialog === "photo" && <PhotoDialog onClose={() => setDialog(null)} />}
    </section>
  );
}

function LinkedInCard() {
  const { profile } = useDemo();
  const link = useLink("linkedin");
  return (
    <section aria-labelledby="linkedin-heading" className="rounded-xl border border-line bg-white p-5 shadow-soft">
      <div className="flex items-start gap-4">
        <LinkedInMark className="size-10 shrink-0" />
        <div className="min-w-0 flex-1">
          <h2 id="linkedin-heading" className="text-lg font-normal">
            LinkedIn <span className="text-sm text-muted">(optional)</span>
          </h2>
          <p className="text-sm text-muted">Add your LinkedIn profile to give more context to your experience.</p>
        </div>
        {link.url && (
          <a href={link.url} target="_blank" rel="noopener noreferrer" aria-label="Open LinkedIn in a new tab" className={buttonClass({ variant: "ghost", size: "icon" })}>
            <ExternalLink aria-hidden="true" className="size-4.5" />
          </a>
        )}
      </div>
      {link.url ? (
        <>
          <div className="mt-3 flex items-center gap-3 rounded-lg bg-ice-soft p-2.5">
            <Avatar profile={profile} size={32} />
            <p className="min-w-0 flex-1 truncate text-sm">{link.shortUrl}</p>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-success-soft px-2 py-1 text-xs font-semibold text-success">
              <CircleCheck aria-hidden="true" className="size-3.5" /> Added
            </span>
          </div>
          <div className="mt-2 flex gap-1">
            <button type="button" onClick={link.edit} aria-label="Edit LinkedIn" className={buttonClass({ variant: "ghost", size: "sm" })}>
              Edit
            </button>
            <button type="button" onClick={link.remove} aria-label="Remove LinkedIn" className={buttonClass({ variant: "ghost", size: "sm" })}>
              Remove
            </button>
          </div>
        </>
      ) : (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-ice-soft p-2.5 pl-4">
          <p className="text-sm text-muted">Not linked</p>
          <button type="button" onClick={link.edit} className={buttonClass({ variant: "outline", size: "sm" })}>
            Add LinkedIn
          </button>
        </div>
      )}
      {link.dialog}
    </section>
  );
}

function Strength() {
  const { profile, career, documents } = useDemo();
  const { items, percent } = completion(profile, career, documents);
  const [ring, shown] = useReveal<HTMLDivElement>();
  const radius = 52;
  const length = 2 * Math.PI * radius;

  return (
    <Card title="Profile Strength">
      <div className="flex flex-wrap items-center gap-4">
        <div ref={ring} role="progressbar" aria-label="Profile completion" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="relative mx-auto size-28 shrink-0">
          <svg aria-hidden="true" viewBox="0 0 120 120" className="size-full -rotate-90">
            <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="9" className="stroke-ice" />
            <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="9" strokeLinecap="round" strokeDasharray={length} strokeDashoffset={length * (1 - (shown ? percent : 0) / 100)} className="stroke-navy transition-[stroke-dashoffset] delay-300 duration-[1500ms] ease-glide" />
          </svg>
          <span className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl">
              <CountUp value={`${percent}%`} />
            </span>
            <span className="text-xs text-muted">Complete</span>
          </span>
        </div>
        <div className="min-w-36 flex-1">
          <p className="text-sm font-semibold">{percent === 100 ? "Looking good" : "Keep going"}</p>
          <p className="mb-2 text-sm text-muted">{percent === 100 ? "The essentials are in place." : "A few more details will strengthen your profile."}</p>
          <ul>
            {items.map((item) => (
              <li key={item.label}>
                <Link href={hrefFor(item.view)} scroll={false} className="flex min-h-7 items-center gap-2 text-sm hover:text-blue">
                  {item.done ? <CircleCheck aria-hidden="true" className="size-4.5 shrink-0 text-success" /> : <Circle aria-hidden="true" className="size-4.5 shrink-0 text-muted" />}
                  {item.label}
                  <span className="sr-only">{item.done ? " (done)" : " (still to add)"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-3 border-t border-line pt-3 text-xs text-muted">Certifications, LinkedIn and a website are optional and do not affect this score. You can apply at any time.</p>
    </Card>
  );
}

function Profile() {
  const requested = useSearchParams().get("view");
  const view: ProfileView = profileViews.find((v) => v.id === requested)?.id ?? "overview";
  const open = (next: ProfileView) => window.history.pushState(null, "", hrefFor(next));

  return (
    <div className="container-page space-y-4 py-6">
      <p className="text-xs text-muted">Demonstration profile with a fictional candidate. Changes last until you reload; nothing is sent or stored on a server.</p>
      <Hero />
      <div className="grid items-start gap-4 lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_22rem]">
        <nav aria-label="Profile sections" className="min-w-0 rounded-xl border border-line bg-white p-2 shadow-soft lg:sticky lg:top-20 lg:row-span-2 xl:row-span-1">
          <ul className="fade-right flex gap-1 overflow-x-auto lg:block lg:space-y-1">
            {profileViews.map(({ id, label }) => {
              const Icon = icons[id];
              const current = id === view;
              return (
                <li key={id} className="shrink-0">
                  <Link
                    href={hrefFor(id)}
                    scroll={false}
                    aria-current={current ? "page" : undefined}
                    className={cn("nudge flex min-h-11 items-center gap-3 whitespace-nowrap rounded-lg px-4 text-sm transition-colors duration-300", current ? "bg-ice font-semibold lg:shadow-[inset_4px_0_0_var(--color-navy)]" : "hover:bg-ice-soft")}
                  >
                    <Icon aria-hidden="true" className="size-4.5" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div key={view} className="step-enter min-w-0 space-y-4">
          {view === "overview" && <OverviewView open={open} />}
          {view === "experience" && <ExperienceView />}
          {view === "education" && <EducationView />}
          {view === "certifications" && <CertificationsView />}
          {view === "skills" && <SkillsView />}
          {view === "documents" && <Documents />}
          {view === "links" && <LinksView />}
          {view === "preferences" && <PreferencesView />}
        </div>

        <div className="min-w-0 space-y-4 lg:col-start-2 xl:col-start-3">
          <LinkedInCard />
          <Strength />
          <div className="flex gap-4 rounded-xl border border-line bg-ice-soft p-5">
            <Info aria-hidden="true" className="size-6 shrink-0 text-navy" />
            <div>
              <h2 className="text-lg font-normal">Profile Purpose</h2>
              <p className="text-sm text-muted">Your profile helps you apply faster, track your applications, and share the information employers need.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CareerProfile() {
  return (
    <NotifyProvider>
      <Profile />
    </NotifyProvider>
  );
}
