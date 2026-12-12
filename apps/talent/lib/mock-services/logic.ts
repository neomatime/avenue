// Simulated services: pure functions from one demo database to the next.
// A real build replaces these with API calls; nothing here leaves the browser.
import { TODAY, onboardingSteps } from "../mock-data/seed";
import type { Application, AuditModule, Candidate, Db, Offer, OfferStatus, Opportunity, OpportunityStatus, Placement, Stage } from "../mock-data/types";

let counter = 0;
/** Unique enough for a session of demo records. */
export const newId = (prefix: string) => `${prefix}-new-${Date.now().toString(36)}-${++counter}`;

export const fullName = (c: Pick<Candidate, "firstName" | "lastName">) => `${c.firstName} ${c.lastName}`;
export const candidateOf = (db: Db, application: Application) => db.candidates.find((c) => c.id === application.candidateId)!;
export const roleOf = (db: Db, application: Application) => db.opportunities.find((o) => o.id === application.opportunityId)!;
export const userName = (db: Db, id: string) => db.users.find((u) => u.id === id)?.name ?? "Unassigned";
export const applicationsFor = (db: Db, opportunityId: string) => db.applications.filter((a) => a.opportunityId === opportunityId);
export const closedStages: Stage[] = ["Hired", "Rejected", "Withdrawn"];

export function log(db: Db, user: string, module: AuditModule, action: string, record: string, detail = ""): Db {
  return { ...db, audit: [{ id: newId("g"), at: `${TODAY}T${new Date().toTimeString().slice(0, 5)}`, user, module, action, record, detail }, ...db.audit] };
}

/** Replaces the record with the same id, or adds it to the top of the list. */
export function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  return list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list];
}

export function nextOpportunityRef(db: Db, department: string) {
  const prefix = db.opportunities.find((o) => o.department === department)?.ref.split("-")[0] ?? "OPP";
  return `${prefix}-2026-${String(db.opportunities.length + 1).padStart(3, "0")}`;
}

export function saveOpportunity(db: Db, actor: string, opportunity: Opportunity): Db {
  const existing = db.opportunities.some((o) => o.id === opportunity.id);
  const next = { ...db, opportunities: upsert(db.opportunities, { ...opportunity, updatedAt: TODAY }) };
  return log(next, actor, "Opportunities", existing ? "Updated opportunity" : "Created opportunity", opportunity.ref, opportunity.status);
}

export function setOpportunityStatus(db: Db, actor: string, ids: string[], status: OpportunityStatus, reason?: string): Db {
  return ids.reduce((state, id) => {
    const current = state.opportunities.find((o) => o.id === id);
    if (!current) return state;
    const changed: Opportunity = { ...current, status, updatedAt: TODAY, featured: status === "Published" && current.featured, archiveReason: status === "Archived" ? (reason ?? "Position filled") : undefined };
    return log({ ...state, opportunities: upsert(state.opportunities, changed) }, actor, "Opportunities", status === "Archived" ? "Archived opportunity" : "Changed opportunity status", current.ref, status);
  }, db);
}

function touchCandidate(db: Db, id: string, text: string, by: string, patch: Partial<Candidate> = {}): Db {
  return { ...db, candidates: db.candidates.map((c) => (c.id === id ? { ...c, ...patch, lastActivity: TODAY, activity: [{ at: TODAY, text, by }, ...c.activity] } : c)) };
}

export function saveCandidate(db: Db, actor: string, candidate: Candidate): Db {
  const existing = db.candidates.some((c) => c.id === candidate.id);
  const next = touchCandidate({ ...db, candidates: upsert(db.candidates, candidate) }, candidate.id, existing ? "Profile updated" : "Candidate added to AVENUE Talent", actor);
  return log(next, actor, "Candidates", existing ? "Updated candidate" : "Added candidate", candidate.ref);
}

export function addCandidates(db: Db, actor: string, candidates: Candidate[]): Db {
  return log({ ...db, candidates: [...candidates, ...db.candidates] }, actor, "Candidates", "Imported candidates", `${candidates.length} records`);
}

export const nextCandidateRef = (db: Db, offset = 0) => `CAN-${String(4301 + db.candidates.length + offset).padStart(6, "0")}`;

export function moveApplication(db: Db, actor: string, id: string, stage: Stage): Db {
  const current = db.applications.find((a) => a.id === id);
  if (!current || current.stage === stage) return db;
  const changed: Application = { ...current, stage, history: [{ at: TODAY, text: `Moved from ${current.stage} to ${stage}`, by: actor }, ...current.history] };
  const next = touchCandidate({ ...db, applications: upsert(db.applications, changed) }, current.candidateId, `Application moved to ${stage}`, actor);
  return log(next, actor, "Applications", "Moved application", current.ref, `${current.stage} to ${stage}`);
}

export function saveApplication(db: Db, actor: string, application: Application, action = "Updated application"): Db {
  return log({ ...db, applications: upsert(db.applications, application) }, actor, "Applications", action, application.ref);
}

export function newApplication(db: Db, actor: string, candidateId: string, opportunityId: string): { db: Db; id: string } {
  const candidate = db.candidates.find((c) => c.id === candidateId)!;
  const id = newId("a");
  const application: Application = {
    id, candidateId, opportunityId,
    ref: `APP-${String(4821 + db.applications.length).padStart(6, "0")}`,
    appliedAt: TODAY, stage: "Submitted", priority: "Medium", recruiterId: "u1", rating: 0, source: candidate.source,
    answers: [], checklist: {}, scores: {}, recommendation: "", comments: "", notes: [],
    history: [{ at: TODAY, text: "Application added by the recruitment team", by: actor }],
  };
  return { id, db: saveApplication(db, actor, application, "Added application") };
}

export const activeApplication = (db: Db, candidateId: string, opportunityId: string) =>
  db.applications.find((a) => a.candidateId === candidateId && a.opportunityId === opportunityId && !closedStages.includes(a.stage));

export type OfferAction = "submit" | "approve" | "return" | "issue" | "accept" | "decline";

/** Which steps an offer can take next, given the approval rule. */
export function offerActions(status: OfferStatus, needsApproval: boolean): OfferAction[] {
  if (status === "Draft") return needsApproval ? ["submit"] : ["issue"];
  if (status === "Pending Approval") return ["approve", "return"];
  if (status === "Approved") return ["issue"];
  if (status === "Issued") return ["accept", "decline"];
  return [];
}

const outcomes: Record<OfferAction, { status: OfferStatus; text: string }> = {
  submit: { status: "Pending Approval", text: "Sent for approval" },
  approve: { status: "Approved", text: "Approved" },
  return: { status: "Draft", text: "Returned for changes" },
  issue: { status: "Issued", text: "Issued to candidate (demonstration)" },
  accept: { status: "Accepted", text: "Candidate acceptance recorded" },
  decline: { status: "Declined", text: "Candidate decline recorded" },
};

export function saveOffer(db: Db, actor: string, offer: Offer): Db {
  const existing = db.offers.some((o) => o.id === offer.id);
  let next: Db = { ...db, offers: upsert(db.offers, offer) };
  if (!existing) next = moveApplication(next, actor, offer.applicationId, "Offer");
  return log(next, actor, "Offers", existing ? "Updated offer" : "Created offer", offer.ref, offer.status);
}

export function advanceOffer(db: Db, actor: string, id: string, action: OfferAction): Db {
  const current = db.offers.find((o) => o.id === id);
  if (!current || !offerActions(current.status, db.rules.offerApproval).includes(action)) return db;
  const { status, text } = outcomes[action];
  const changed: Offer = { ...current, status, history: [...current.history, { at: TODAY, text, by: actor }] };
  let next = log({ ...db, offers: upsert(db.offers, changed) }, actor, "Offers", text, current.ref, status);
  if (action === "accept") next = createPlacement(moveApplication(next, actor, current.applicationId, "Hired"), actor, changed);
  return next;
}

function createPlacement(db: Db, actor: string, offer: Offer): Db {
  if (db.placements.some((p) => p.offerId === offer.id)) return db;
  const application = db.applications.find((a) => a.id === offer.applicationId)!;
  const placement: Placement = {
    id: newId("p"), offerId: offer.id, candidateId: application.candidateId, position: offer.position, department: offer.department,
    startDate: offer.startDate, status: "Pre-boarding", managerId: roleOf(db, application).managerId,
    checklist: onboardingSteps.map((label, i) => ({ label, done: i === 0 })), handoverNotes: "", handedOver: false,
  };
  return log({ ...db, placements: [placement, ...db.placements] }, actor, "Placements", "Created placement", offer.ref);
}

export function savePlacement(db: Db, actor: string, placement: Placement, action = "Updated placement"): Db {
  return log({ ...db, placements: upsert(db.placements, placement) }, actor, "Placements", action, placement.position, placement.status);
}

/** Weighted score out of 100 from ratings of 1 to 5. */
export function weightedScore(criteria: { id: string; weight: number }[], ratings: Record<string, number>) {
  return Math.round(criteria.reduce((sum, c) => sum + ((ratings[c.id] ?? 0) / 5) * c.weight, 0));
}

export const assessmentScore = (sections: { max: number; score: number }[]) => {
  const max = sections.reduce((sum, s) => sum + s.max, 0);
  return max ? Math.round((sections.reduce((sum, s) => sum + s.score, 0) / max) * 100) : 0;
};
