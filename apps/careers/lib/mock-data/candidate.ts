/**
 * The single source of the demonstration candidate. Thabo Mokoena is fictional, as are the
 * employers, institutions and certificate issuers. No real person's information belongs here.
 */
import type { Application, Career, CandidateDocument, Meeting } from "./types";

export const candidate = {
  firstName: "Thabo",
  lastName: "Mokoena",
  email: "thabo.mokoena@example.com",
  phone: "+27 72 000 0000",
  country: "South Africa",
  province: "Gauteng",
  city: "Johannesburg",
  linkedin: "",
  portfolio: "",
  /** Fictional portrait. Empty shows initials. */
  avatar: "/images/avatar-candidate.webp",
};

export const seedCareer: Career = {
  summary:
    "Financial Analyst with 5 years of experience in budgeting, forecasting and management reporting. I turn financial data into clear recommendations that help teams make better decisions, and want to grow in corporate finance and business strategy.",
  yearsExperience: "5 years",
  jobs: [
    {
      id: "job-1",
      role: "Financial Analyst",
      employer: "Meridian Advisory Group",
      location: "Johannesburg",
      type: "Full-time",
      start: "2024-03",
      end: "",
      description: "Own the monthly forecast and variance pack for three business units, and build the models behind investment decisions.",
    },
    {
      id: "job-2",
      role: "Junior Financial Analyst",
      employer: "Kestrel Ridge Capital",
      location: "Johannesburg",
      type: "Full-time",
      start: "2021-12",
      end: "2024-02",
      description: "Prepared management accounts, supported the annual budget and automated recurring reports in Excel and Power BI.",
    },
  ],
  education: [
    { id: "edu-1", qualification: "BCom Financial Management", institution: "Highveld Business School", startYear: "2019", endYear: "2021" },
  ],
  certifications: [{ id: "cert-1", name: "Certificate in Financial Modelling", issuer: "Ledgerline Institute", issued: "2023-08", expires: "" }],
  skills: [
    ...["Financial Analysis", "Financial Modelling", "Forecasting & Budgeting", "Variance Analysis", "Management Reporting", "Valuation", "Advanced Excel", "Power BI", "SQL"].map(
      (name, i) => ({ id: `skill-${i}`, name, group: "Technical" as const }),
    ),
    ...["Stakeholder Management", "Business Partnering", "Presenting to Leadership", "Problem Solving"].map((name, i) => ({ id: `skill-p${i}`, name, group: "Professional" as const })),
  ],
  preferences: {
    interests: ["Financial Analysis", "Corporate Finance", "Business Strategy"],
    availability: "One month’s notice",
    employmentType: "Full-time",
    arrangements: [],
    locations: ["Johannesburg"],
  },
};

const cv = { name: "Thabo_Mokoena_CV.pdf", size: 1_258_000 };

export const seedApplications: Application[] = [
  { reference: "AV-FIN-2026-00815", opportunitySlug: "management-accountant", submittedAt: "2026-12-07", step: 1, documents: [cv] },
  { reference: "AV-FIN-2026-00771", opportunitySlug: "senior-financial-analyst", submittedAt: "2026-12-02", step: 3, documents: [cv] },
  { reference: "AV-FIN-2026-00642", opportunitySlug: "finance-business-partner", submittedAt: "2026-11-18", step: 4, documents: [cv] },
];

export const seedMeetings: Meeting[] = [
  { id: "m1", applicationReference: "AV-FIN-2026-00771", title: "Panel interview", host: "the Group Finance panel", date: "2026-12-15", time: "10:00", minutes: 45, service: "Microsoft Teams", status: "invited" },
  { id: "m2", applicationReference: "AV-FIN-2026-00771", title: "Case study discussion", host: "the hiring manager", date: "2026-12-17", time: "14:00", minutes: 60, service: "Zoom", status: "confirmed" },
  { id: "m3", applicationReference: "AV-FIN-2026-00771", title: "Introductory call", host: "the talent team", date: "2026-12-04", time: "09:30", minutes: 30, service: "Google Meet", status: "confirmed" },
];

export const seedDocuments: CandidateDocument[] = [
  { id: "cv", ...cv, kind: "CV", addedAt: "2026-11-18" },
  { id: "transcript", name: "Thabo_Mokoena_Academic_Transcript.pdf", kind: "Supporting document", size: 440_000, addedAt: "2026-11-18" },
];

export const seedNotifications = [
  { id: "n1", title: "Interview invitation", text: "You are invited to a panel interview for Senior Financial Analyst.", date: "2026-12-09", href: "/account/meetings", unread: true },
  { id: "n2", title: "Application received", text: "We have received your Management Accountant application.", date: "2026-12-07", href: "/account/applications/AV-FIN-2026-00815", unread: false },
  { id: "n3", title: "New roles in Finance", text: "New finance opportunities match your interests.", date: "2026-12-05", href: "/categories/finance", unread: false },
];

export const savedSeed: Record<string, string> = {
  "business-analyst": "2026-12-09",
  "senior-financial-accountant": "2026-12-08",
  "fpanda-analyst": "2026-12-06",
  "data-analyst": "2026-12-05",
  "operations-coordinator": "2026-12-04",
};
