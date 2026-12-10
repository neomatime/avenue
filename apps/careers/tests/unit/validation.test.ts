import { describe, expect, it } from "vitest";
import { pageList } from "@avenue/ui";
import { MAX_FILE_BYTES, experienceSchema, fileError, personalSchema } from "@/lib/validation/application";

const personal = { firstName: "A", lastName: "B", email: "a@example.com", phone: "+27 72 000 0000", country: "South Africa", province: "Gauteng", city: "Johannesburg", linkedin: "", portfolio: "" };

describe("application validation", () => {
  it("accepts complete personal details and rejects bad email, phone and URL", () => {
    expect(personalSchema.safeParse(personal).success).toBe(true);
    for (const bad of [{ email: "nope" }, { phone: "12" }, { linkedin: "not a link" }, { firstName: " " }]) {
      expect(personalSchema.safeParse({ ...personal, ...bad }).success).toBe(false);
    }
  });

  it("requires a CV and every screening answer", () => {
    const experience = { cv: { name: "cv.pdf", size: 10 }, qualification: "Diploma", years: "1–2 years", employer: "", role: "", previousEmployer: "", previousRole: "", answers: { excel: "Yes" }, workAuthorised: "Yes", notice: "1 month", salaryExpectation: "", documents: [], coverLetter: "" };
    expect(experienceSchema.safeParse(experience).success).toBe(true);
    expect(experienceSchema.safeParse({ ...experience, cv: null }).success).toBe(false);
    expect(experienceSchema.safeParse({ ...experience, answers: { excel: "" } }).success).toBe(false);
  });

  it("rejects unsupported, oversized and empty files", () => {
    expect(fileError({ name: "cv.PDF", size: 100 })).toBeUndefined();
    expect(fileError({ name: "cv.docm", size: 100 })).toBeDefined();
    expect(fileError({ name: "cv.pdf.exe", size: 100 })).toBeDefined();
    expect(fileError({ name: "cv.pdf", size: MAX_FILE_BYTES + 1 })).toBeDefined();
    expect(fileError({ name: "cv.pdf", size: 0 })).toBeDefined();
  });

  it("builds a compact page list", () => {
    expect(pageList(1, 3)).toEqual([1, 2, 3]);
    expect(pageList(5, 9)).toEqual([1, "…", 4, 5, 6, "…", 9]);
  });
});
