// Reporting figures worked out from the demo records, so charts match the registers.
import { addDays, TODAY } from "../mock-data/seed";
import { sources, type Db } from "../mock-data/types";
import { percent } from "../format";

export const pipelineOrder = ["Submitted", "Screening", "Shortlisted", "Interview", "Assessment", "Offer", "Hired"] as const;

/** How far an application got: rejected or withdrawn ones count up to the last stage they reached. */
function reached(db: Db, id: string) {
  const application = db.applications.find((a) => a.id === id)!;
  const index = pipelineOrder.indexOf(application.stage as (typeof pipelineOrder)[number]);
  if (index >= 0) return index;
  const from = application.history.find((h) => h.text.startsWith("Moved from "))?.text.split(" ")[2];
  return Math.max(0, pipelineOrder.indexOf(from as (typeof pipelineOrder)[number]));
}

export function funnel(db: Db) {
  const depths = db.applications.map((a) => reached(db, a.id));
  return pipelineOrder.map((stage, i) => {
    const count = depths.filter((d) => d >= i).length;
    const before = i ? depths.filter((d) => d >= i - 1).length : count;
    return { stage, count, current: db.applications.filter((a) => a.stage === stage).length, conversion: percent(count, before) };
  });
}

export function sourcePerformance(db: Db) {
  return sources.map((source) => {
    const list = db.applications.filter((a) => a.source === source);
    const shortlisted = list.filter((a) => reached(db, a.id) >= 2).length;
    const hired = list.filter((a) => a.stage === "Hired").length;
    return { source, applications: list.length, shortlisted, hired, hireRate: percent(hired, list.length) };
  });
}

const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** Days from application to accepted offer, for every accepted offer. */
export function timeToHire(db: Db) {
  return db.offers
    .filter((o) => o.status === "Accepted")
    .map((offer) => {
      const application = db.applications.find((a) => a.id === offer.applicationId)!;
      const accepted = offer.history.at(-1)!.at;
      return { id: offer.id, position: offer.position, department: offer.department, days: days(application.appliedAt, accepted), accepted };
    });
}

export const average = (values: number[]) => (values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0);

export function headline(db: Db) {
  return {
    applications: db.applications.length,
    vacancies: db.opportunities.filter((o) => o.status === "Published").length,
    pipeline: db.applications.filter((a) => !["Hired", "Rejected", "Withdrawn"].includes(a.stage)).length,
    interviews: db.interviews.filter((i) => i.date >= TODAY && (i.status === "Scheduled" || i.status === "Pending")).length,
    offers: db.offers.filter((o) => o.status === "Issued" || o.status === "Accepted").length,
    placements: db.placements.length,
  };
}

/** Applications received per week, oldest first. */
export function weeklyApplications(db: Db, weeks = 8) {
  return Array.from({ length: weeks }, (_, i) => {
    const end = addDays(TODAY, -7 * (weeks - 1 - i));
    const start = addDays(end, -6);
    return { label: end, value: db.applications.filter((a) => a.appliedAt >= start && a.appliedAt <= end).length };
  });
}
