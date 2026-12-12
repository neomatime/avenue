import { z } from "zod";

const required = (what: string) => z.string().trim().min(1, `Enter ${what}.`);
const chosen = (what: string) => z.string().min(1, `Choose ${what}.`);
const email = z.string().trim().email("Enter a valid email address.");

export const opportunitySchema = z
  .object({
    title: required("a job title"),
    department: chosen("a department"),
    category: chosen("a category"),
    location: chosen("a location"),
    employmentType: chosen("an employment type"),
    workArrangement: chosen("a work arrangement"),
    seniority: chosen("a level"),
    salaryMin: z.coerce.number({ message: "Enter a number." }).min(1, "Enter the lowest salary."),
    salaryMax: z.coerce.number({ message: "Enter a number." }).min(1, "Enter the highest salary."),
    showSalary: z.boolean(),
    vacancies: z.coerce.number().int("Enter a whole number.").min(1, "At least one vacancy."),
    closingDate: chosen("a closing date"),
    description: required("a description").min(40, "Write at least 40 characters."),
    responsibilities: required("at least one responsibility"),
    qualifications: required("at least one qualification"),
    experience: required("the experience needed"),
    benefits: z.string(),
  })
  .refine((v) => v.salaryMax >= v.salaryMin, { path: ["salaryMax"], message: "Must be at least the lowest salary." });

export const candidateSchema = z.object({
  firstName: required("a first name"),
  lastName: required("a last name"),
  email,
  phone: z.string().trim().regex(/^\+?[\d ()-]{9,}$/, "Enter a phone number with at least 9 digits."),
  location: chosen("a location"),
  currentRole: required("a current or most recent role"),
  employer: z.string(),
  experienceYears: z.coerce.number({ message: "Enter a number." }).min(0, "Cannot be negative.").max(60, "Check this number."),
  qualification: required("a highest qualification"),
  source: chosen("a source"),
  skills: z.string(),
  summary: z.string().max(600, "Keep it under 600 characters."),
});

export const inviteSchema = z.object({ name: required("a name"), email, role: chosen("a role"), department: chosen("a department") });

/** First message per field, for simple forms. */
export function errorsOf(result: { success: boolean; error?: z.ZodError }) {
  const errors: Record<string, string> = {};
  for (const issue of result.error?.issues ?? []) errors[String(issue.path[0])] ??= issue.message;
  return errors;
}

export const lines = (text: string) => text.split("\n").map((line) => line.trim()).filter(Boolean);
export const list = (text: string) => text.split(",").map((item) => item.trim()).filter(Boolean);
