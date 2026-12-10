/** Entirely fictional candidate. Not a real person's data. */
import type { Application } from "./types";

export const candidate = {
  firstName: "Johannes",
  lastName: "Mokoena",
  email: "johannes.mokoena@example.com",
  phone: "+27 72 000 0000",
  country: "South Africa",
  province: "Gauteng",
  city: "Johannesburg",
  linkedin: "",
  portfolio: "",
  avatar: "/images/avatar-candidate.webp",
};

const cv = { name: "Johannes_Mokoena_CV.pdf", size: 1_258_000 };

export const seedApplications: Application[] = [
  { reference: "AV-FIN-2026-00815", opportunitySlug: "management-accountant", submittedAt: "2026-12-07", step: 1, documents: [cv] },
  { reference: "AV-TEC-2026-00771", opportunitySlug: "data-analyst", submittedAt: "2026-12-02", step: 3, documents: [cv] },
  { reference: "AV-BUS-2026-00642", opportunitySlug: "senior-business-analyst", submittedAt: "2026-11-18", step: 4, documents: [cv] },
];

export const seedDocuments = [
  { id: "cv", ...cv, kind: "CV", addedAt: "2026-11-18" },
  { id: "transcript", name: "Johannes_Mokoena_Academic_Transcript.pdf", kind: "Supporting document", size: 440_000, addedAt: "2026-11-18" },
];

export const seedNotifications = [
  { id: "n1", title: "Interview stage", text: "Your Data Analyst application has moved to the interview stage.", date: "2026-12-09", href: "/account/applications/AV-TEC-2026-00771", unread: true },
  { id: "n2", title: "Application received", text: "We have received your Management Accountant application.", date: "2026-12-07", href: "/account/applications/AV-FIN-2026-00815", unread: false },
  { id: "n3", title: "New roles in Finance", text: "New finance opportunities match your interests.", date: "2026-12-05", href: "/categories/finance", unread: false },
];

export const savedSeed: Record<string, string> = {
  "business-analyst": "2026-12-09",
  "data-engineer": "2026-12-08",
  "operations-coordinator": "2026-12-06",
  "digital-marketing-specialist": "2026-12-04",
};
