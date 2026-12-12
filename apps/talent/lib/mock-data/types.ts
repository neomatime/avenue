// Fictional demonstration records only. These shapes are what a future API would return.

export const stages = ["Submitted", "Screening", "Shortlisted", "Interview", "Assessment", "Offer", "Hired", "Rejected", "Withdrawn"] as const;
export type Stage = (typeof stages)[number];
export const sources = ["AVENUE Careers", "LinkedIn", "Referral", "Agency", "Other"] as const;
export type Source = (typeof sources)[number];
export type RoleId = "administrator" | "recruiter" | "hiring-manager" | "interviewer";

export type User = {
  id: string;
  name: string;
  email: string;
  role: RoleId;
  title: string;
  department: string;
  status: "Active" | "Pending" | "Suspended";
  lastActive: string;
};

export type Question = { id: string; label: string; type: "Short text" | "Long text" | "Yes / No" | "Single choice" | "Number" | "File upload"; required: boolean };

export type OpportunityStatus = "Published" | "In Review" | "Draft" | "Closed" | "Archived";
export type Opportunity = {
  id: string;
  ref: string;
  title: string;
  department: string;
  category: string;
  location: string;
  employmentType: string;
  workArrangement: string;
  seniority: string;
  salaryMin: number;
  salaryMax: number;
  showSalary: boolean;
  description: string;
  responsibilities: string[];
  qualifications: string[];
  experience: string;
  benefits: string[];
  closingDate: string;
  status: OpportunityStatus;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  managerId: string;
  vacancies: number;
  questions: Question[];
  archiveReason?: string;
};

export type Activity = { at: string; text: string; by: string };
export type Note = { id: string; at: string; by: string; text: string };
export type Role = { title: string; employer: string; period: string; points: string[] };
export type Study = { qualification: string; institution: string; period: string };

export type Candidate = {
  id: string;
  ref: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  currentRole: string;
  employer: string;
  experienceYears: number;
  qualification: string;
  source: Source;
  addedAt: string;
  lastActivity: string;
  summary: string;
  skills: string[];
  employment: Role[];
  education: Study[];
  certifications: string[];
  documents: { name: string; kind: string; size: string; at: string }[];
  availability: string;
  salaryExpectation: number;
  inTalentPool: boolean;
  segment: string;
  consent: { status: "Granted" | "Expiring" | "Withdrawn"; expires: string };
  archived: boolean;
  activity: Activity[];
};

export type Application = {
  id: string;
  ref: string;
  candidateId: string;
  opportunityId: string;
  appliedAt: string;
  stage: Stage;
  priority: "High" | "Medium" | "Low";
  recruiterId: string;
  rating: number;
  source: Source;
  answers: { question: string; answer: string }[];
  checklist: Record<string, boolean>;
  scores: Record<string, number>;
  recommendation: "" | "Advance" | "Hold" | "Reject";
  comments: string;
  notes: Note[];
  history: Activity[];
};

export type InterviewFormat = "Online video" | "In person" | "Phone";
export type Interview = {
  id: string;
  applicationId: string;
  type: string;
  date: string;
  start: string;
  end: string;
  format: InterviewFormat;
  location: string;
  instructions: string;
  panelIds: string[];
  status: "Scheduled" | "Pending" | "Completed" | "Cancelled";
  ratings: Record<string, number>;
  feedback: string;
  recommendation: "" | "Progress" | "Hold" | "Do not progress";
};

export type AssessmentStatus = "Not Started" | "In Progress" | "Completed" | "Expired";
export type Assessment = {
  id: string;
  name: string;
  type: "Technical" | "Aptitude" | "Behavioural" | "Situational" | "Skills";
  applicationId: string;
  assignedAt: string;
  dueAt: string;
  status: AssessmentStatus;
  progress: number;
  sections: { name: string; max: number; score: number }[];
  reviewerComment: string;
  recommendation: "" | "Progress" | "Hold" | "Do not progress";
};

export type OfferStatus = "Draft" | "Pending Approval" | "Approved" | "Issued" | "Accepted" | "Declined";
export type Offer = {
  id: string;
  ref: string;
  applicationId: string;
  position: string;
  department: string;
  employmentType: string;
  salary: number;
  startDate: string;
  expiry: string;
  benefits: string[];
  conditions: string;
  status: OfferStatus;
  createdAt: string;
  history: Activity[];
};

export type PlacementStatus = "Pre-boarding" | "Onboarding" | "Started" | "Completed";
export type Placement = {
  id: string;
  offerId: string;
  candidateId: string;
  position: string;
  department: string;
  startDate: string;
  status: PlacementStatus;
  managerId: string;
  checklist: { label: string; done: boolean }[];
  handoverNotes: string;
  handedOver: boolean;
};

export const templateCategories = ["Email", "Interview", "Assessment", "Offer", "Candidate communication"] as const;
export type Template = {
  id: string;
  name: string;
  category: (typeof templateCategories)[number];
  subject: string;
  body: string;
  status: "Active" | "Draft";
  updatedAt: string;
  updatedBy: string;
};

export const auditModules = ["Opportunities", "Candidates", "Applications", "Interviews", "Assessments", "Offers", "Placements", "Administration", "Reporting"] as const;
export type AuditModule = (typeof auditModules)[number];
export type AuditEntry = { id: string; at: string; user: string; action: string; module: AuditModule; record: string; detail: string };

export type Integration = { id: string; name: string; category: string; description: string; connected: boolean; lastSync: string };
export type WorkflowStage = { id: Stage; description: string; enabled: boolean; sla: string; rule: string };
export type WorkflowRules = { offerApproval: boolean; placementApproval: boolean; slaTracking: boolean; automation: boolean };

export type Toggle = { id: string; label: string; enabled: boolean };
export type Portal = {
  name: string;
  tagline: string;
  primary: string;
  secondary: string;
  accent: string;
  logoName: string;
  faviconName: string;
  navigation: Toggle[];
  categories: string[];
  content: Toggle[];
  footer: Toggle[];
  contactEmail: string;
  pageTitle: string;
  metaDescription: string;
  indexing: boolean;
  showSalaries: boolean;
};

export type Db = {
  users: User[];
  opportunities: Opportunity[];
  candidates: Candidate[];
  applications: Application[];
  interviews: Interview[];
  assessments: Assessment[];
  offers: Offer[];
  placements: Placement[];
  templates: Template[];
  audit: AuditEntry[];
  integrations: Integration[];
  workflow: WorkflowStage[];
  rules: WorkflowRules;
  portal: Portal;
};
