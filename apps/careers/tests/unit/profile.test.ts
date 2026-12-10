import { describe, expect, it } from "vitest";
import { candidate, savedSeed, seedApplications, seedCareer, seedDocuments } from "../../lib/mock-data/candidate";
import { opportunities } from "../../lib/mock-data/opportunities";
import { activeApplications, completion, duration } from "../../lib/profile";
import { rescheduleSchema, timeSlots } from "../../lib/validation/meeting";
import { jobSchema, linkedinSchema, toWebUrl, websiteSchema } from "../../lib/validation/profile";

describe("demonstration persona", () => {
  it("only refers to opportunities that exist", () => {
    const slugs = new Set(opportunities.map((o) => o.slug));
    for (const slug of [...Object.keys(savedSeed), ...seedApplications.map((a) => a.opportunitySlug)]) expect(slugs).toContain(slug);
  });

  it("has two active applications", () => {
    expect(activeApplications(seedApplications)).toHaveLength(2);
  });
});

describe("profile completion", () => {
  const score = (career = seedCareer, profile = candidate, documents = seedDocuments) => completion(profile, career, documents).percent;

  it("starts with only the working arrangement missing", () => {
    expect(score()).toBe(86);
    expect(score({ ...seedCareer, preferences: { ...seedCareer.preferences, arrangements: ["Hybrid"] } })).toBe(100);
  });

  it("is never lowered by missing optional information", () => {
    const withoutOptional = { ...seedCareer, certifications: [] };
    const cvOnly = seedDocuments.filter((d) => d.kind === "CV");
    expect(score(withoutOptional, { ...candidate, linkedin: "", portfolio: "", avatar: "" }, cvOnly)).toBe(score());
  });

  it("falls when an essential is removed", () => {
    expect(score(seedCareer, candidate, [])).toBe(71);
  });
});

describe("profile validation", () => {
  it("accepts only LinkedIn profile addresses", () => {
    expect(linkedinSchema.safeParse({ url: "linkedin.com/in/thabo-example" }).success).toBe(true);
    for (const url of ["javascript:alert(1)", "https://example.com/in/someone", "linkedin.com.example.com/in/x", ""]) expect(linkedinSchema.safeParse({ url }).success).toBe(false);
  });

  it("only produces http(s) links", () => {
    expect(websiteSchema.safeParse({ url: "javascript:alert(1)" }).success).toBe(false);
    expect(toWebUrl("example.com")).toBe("https://example.com");
    expect(toWebUrl("http://example.com")).toBe("http://example.com");
  });

  it("rejects a job that ends before it starts", () => {
    const job = { role: "A", employer: "B", location: "", type: "Full-time", start: "2025-05", end: "2025-01", description: "" };
    expect(jobSchema.safeParse(job).success).toBe(false);
    expect(jobSchema.safeParse({ ...job, end: "" }).success).toBe(true);
  });

  it("counts months inclusively", () => {
    expect(duration("2021-12", "2024-02", "2026-12-10")).toBe("2 yrs 3 mos");
  });
});

describe("requesting another interview time", () => {
  const schema = rescheduleSchema({ date: "2026-12-15", time: "10:00" }, "2026-12-10");
  const ok = (date: string, time = "10:00") => schema.safeParse({ date, time, note: "" }).success;

  it("accepts only a different slot on a working day within 60 days", () => {
    expect(ok("2026-12-18")).toBe(true);
    expect(ok("2026-12-15", "10:30")).toBe(true);
    for (const date of ["2026-12-10", "2026-12-12", "2026-12-16", "2027-03-01"]) expect(ok(date)).toBe(false);
    expect(ok("2026-12-15")).toBe(false);
  });

  it("offers only times that finish by 17:00", () => {
    expect(timeSlots(60).at(-1)).toBe("16:00");
    expect(timeSlots(45).at(-1)).toBe("16:00");
    expect(timeSlots(30)[0]).toBe("08:00");
  });
});
