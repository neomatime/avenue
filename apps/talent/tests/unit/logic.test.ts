import { describe, expect, it } from "vitest";
import { toCsv } from "@/components/ui/controls";
import { activeHref, visibleNavigation } from "@/lib/configuration/navigation";
import { createSeed } from "@/lib/mock-data/seed";
import { funnel, sourcePerformance } from "@/lib/mock-services/analytics";
import { advanceOffer, moveApplication, offerActions, weightedScore } from "@/lib/mock-services/logic";

const seed = createSeed();
const actor = seed.users[0]!.name;
const ids = (rows: { id: string }[]) => new Set(rows.map((r) => r.id));

describe("mock data", () => {
  it("meets the required volumes", () => {
    expect(seed.opportunities.length).toBeGreaterThanOrEqual(20);
    expect(seed.candidates.length).toBeGreaterThanOrEqual(30);
    expect(seed.applications.length).toBeGreaterThanOrEqual(40);
    expect(seed.interviews.length).toBeGreaterThanOrEqual(10);
    expect(seed.assessments.length).toBeGreaterThanOrEqual(8);
    expect(seed.offers.length).toBeGreaterThanOrEqual(5);
    expect(seed.placements.length).toBeGreaterThanOrEqual(5);
  });

  it("links every record to one that exists", () => {
    const applications = ids(seed.applications);
    const candidates = ids(seed.candidates);
    const opportunities = ids(seed.opportunities);
    const offers = ids(seed.offers);
    const users = ids(seed.users);
    for (const a of seed.applications) {
      expect(candidates.has(a.candidateId)).toBe(true);
      expect(opportunities.has(a.opportunityId)).toBe(true);
    }
    for (const r of [...seed.interviews, ...seed.assessments, ...seed.offers]) expect(applications.has(r.applicationId)).toBe(true);
    for (const i of seed.interviews) for (const id of i.panelIds) expect(users.has(id)).toBe(true);
    for (const p of seed.placements) {
      expect(offers.has(p.offerId)).toBe(true);
      expect(candidates.has(p.candidateId)).toBe(true);
    }
  });

  it("uses only example.com addresses for candidates", () => {
    expect(seed.candidates.every((c) => c.email.endsWith("@example.com"))).toBe(true);
  });
});

describe("services", () => {
  it("records a stage move without changing the original data", () => {
    const application = seed.applications.find((a) => a.stage === "Submitted")!;
    const next = moveApplication(seed, actor, application.id, "Screening");
    expect(next.applications.find((a) => a.id === application.id)!.stage).toBe("Screening");
    expect(next.audit.length).toBeGreaterThan(seed.audit.length);
    expect(application.stage).toBe("Submitted");
  });

  it("requires approval before an offer can be issued, unless approvals are off", () => {
    expect(offerActions("Draft", true)).toEqual(["submit"]);
    expect(offerActions("Draft", false)).toEqual(["issue"]);
    expect(offerActions("Accepted", true)).toEqual([]);
  });

  it("creates a placement and marks the application hired on acceptance", () => {
    const offer = seed.offers.find((o) => o.status === "Issued")!;
    const next = advanceOffer(seed, actor, offer.id, "accept");
    expect(next.placements.some((p) => p.offerId === offer.id)).toBe(true);
    expect(next.applications.find((a) => a.id === offer.applicationId)!.stage).toBe("Hired");
  });

  it("weights evaluation scores out of 100", () => {
    const criteria = [
      { id: "a", weight: 60 },
      { id: "b", weight: 40 },
    ];
    expect(weightedScore(criteria, { a: 5, b: 5 })).toBe(100);
    expect(weightedScore(criteria, {})).toBe(0);
  });

  it("never counts more applications at a later stage than an earlier one", () => {
    const counts = funnel(seed).map((s) => s.count);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });

  it("accounts for every application by source", () => {
    expect(sourcePerformance(seed).reduce((sum, r) => sum + r.applications, 0)).toBe(seed.applications.length);
  });
});

describe("configuration and export", () => {
  it("shows Administration only to administrators", () => {
    const sections = (role: Parameters<typeof visibleNavigation>[0]) => visibleNavigation(role).flatMap((s) => s.items.map((i) => i.label));
    expect(sections("administrator")).toContain("Administration");
    expect(sections("recruiter")).not.toContain("Administration");
  });

  it("matches a detail page to its navigation entry", () => {
    expect(activeHref("/offers/f1")).toBe("/offers");
  });

  it("stops spreadsheet formulas in exported text", () => {
    expect(toCsv([["=1+1", 'a "b"']])).toBe(`"'=1+1","a ""b"""`);
  });
});
