import type { candidate } from "./mock-data/candidate";
import { statusSteps, type Application, type CandidateDocument, type Career, type Meeting } from "./mock-data/types";

export const profileViews = [
  { id: "overview", label: "Overview" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certifications" },
  { id: "skills", label: "Skills" },
  { id: "documents", label: "Documents" },
  { id: "links", label: "Links & Profiles" },
  { id: "preferences", label: "Preferences" },
] as const;
export type ProfileView = (typeof profileViews)[number]["id"];

export const activeApplications = (applications: Application[]) => applications.filter((a) => !a.withdrawn && a.step < statusSteps.length - 1);

/** Meetings for applications that have not been withdrawn. */
export const visibleMeetings = (meetings: Meeting[], applications: Application[]) => meetings.filter((m) => applications.some((a) => a.reference === m.applicationReference && !a.withdrawn));

export const awaitingReply = (meetings: Meeting[], applications: Application[], today: string) => visibleMeetings(meetings, applications).filter((m) => m.status === "invited" && m.date >= today).length;

export const currentJob = (career: Career) => career.jobs.find((job) => !job.end);

/**
 * Only the essentials count. Certifications, LinkedIn, a website and supporting documents are
 * optional: they never lower the score, and no score is needed to apply.
 */
export function completion(profile: typeof candidate, career: Career, documents: CandidateDocument[]) {
  const { preferences } = career;
  const items: { label: string; view: ProfileView; done: boolean }[] = [
    { label: "Contact details", view: "overview", done: [profile.firstName, profile.lastName, profile.email, profile.phone, profile.city].every(Boolean) },
    { label: "Professional summary", view: "overview", done: !!career.summary.trim() },
    { label: "Work experience", view: "experience", done: career.jobs.length > 0 },
    { label: "Education", view: "education", done: career.education.length > 0 },
    { label: "Skills", view: "skills", done: career.skills.length > 0 },
    { label: "CV / Documents", view: "documents", done: documents.some((d) => d.kind === "CV") },
    { label: "Career preferences", view: "preferences", done: preferences.interests.length > 0 && !!preferences.availability && preferences.arrangements.length > 0 },
  ];
  return { items, percent: Math.round((items.filter((i) => i.done).length / items.length) * 100) };
}

const month = new Intl.DateTimeFormat("en-ZA", { month: "short", year: "numeric", timeZone: "UTC" });
export const formatMonth = (value: string) => (value ? month.format(new Date(`${value}-01T00:00:00Z`)) : "Present");

/** Whole years and months between two "YYYY-MM" values, counting both ends. */
export function duration(start: string, end: string, today: string) {
  const index = (value: string) => Number(value.slice(0, 4)) * 12 + Number(value.slice(5, 7)) - 1;
  const months = index(end || today.slice(0, 7)) - index(start) + 1;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [years && `${years} yr${years > 1 ? "s" : ""}`, rest && `${rest} mo${rest > 1 ? "s" : ""}`].filter(Boolean).join(" ");
}
