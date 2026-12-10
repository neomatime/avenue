export type EmploymentType = "Full-time" | "Contract" | "Internship";
export type Arrangement = "On-site" | "Hybrid" | "Remote";
export type Level = "Entry-level" | "Mid-level" | "Senior" | "Lead";

export type Category = {
  slug: string;
  name: string;
  intro: string;
  pillars: string[];
  responsibilities: string[];
  qualifications: string[];
  screening: { id: string; question: string; hint: string }[];
};

export type Opportunity = {
  slug: string;
  reference: string;
  title: string;
  categorySlug: string;
  location: string;
  type: EmploymentType;
  arrangement: Arrangement;
  level: Level;
  postedAt: string;
  closingDate: string;
  salary?: string;
  featured: boolean;
  closed?: boolean;
  summary: string;
  about: string;
  responsibilities: string[];
  qualifications: string[];
  bring: string[];
};

export const statusSteps = ["Application received", "Application review", "Shortlisting", "Interview", "Outcome"] as const;

export type FileMeta = { name: string; size: number };

export type Application = {
  reference: string;
  opportunitySlug: string;
  submittedAt: string;
  /** Index into statusSteps. */
  step: number;
  withdrawn?: boolean;
  documents: FileMeta[];
};
