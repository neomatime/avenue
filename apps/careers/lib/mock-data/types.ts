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

/** The reusable candidate profile. Months are "YYYY-MM"; an empty end means "current". */
export type Job = { id: string; role: string; employer: string; location: string; type: string; start: string; end: string; description: string };
export type Education = { id: string; qualification: string; institution: string; startYear: string; endYear: string };
export type Certification = { id: string; name: string; issuer: string; issued: string; expires: string };
export type SkillGroup = "Technical" | "Professional";
export type Skill = { id: string; name: string; group: SkillGroup };
export type CareerPreferences = { interests: string[]; availability: string; employmentType: string; arrangements: string[]; locations: string[] };
export type Career = {
  summary: string;
  yearsExperience: string;
  jobs: Job[];
  education: Education[];
  certifications: Certification[];
  skills: Skill[];
  preferences: CareerPreferences;
};
export type CandidateDocument = { id: string; name: string; kind: "CV" | "Supporting document"; size: number; addedAt: string };

export type MeetingStatus = "invited" | "confirmed" | "new-time-requested";

/** An online interview a hiring team has set up. The call itself runs in the named service. */
export type Meeting = {
  id: string;
  applicationReference: string;
  title: string;
  host: string;
  /** YYYY-MM-DD and HH:mm, South African time. */
  date: string;
  time: string;
  minutes: number;
  service: "Microsoft Teams" | "Google Meet" | "Zoom";
  status: MeetingStatus;
  /** The candidate's suggested new slot. */
  proposed?: { date: string; time: string; note: string };
};
