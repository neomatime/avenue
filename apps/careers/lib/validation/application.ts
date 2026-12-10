import { z } from "zod";

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

/** Client-side convenience only. The server must re-validate type, signature and size. */
export function fileError(file: { name: string; size: number }) {
  if (!/\.(pdf|docx)$/i.test(file.name)) return "Only PDF or DOCX files are accepted.";
  if (file.size > MAX_FILE_BYTES) return "File must be 10 MB or smaller.";
  if (file.size === 0) return "This file is empty.";
  return undefined;
}

const required = (message: string) => z.string().trim().min(1, message);
export const email = z.string().trim().min(1, "Enter your email address.").pipe(z.email("Enter a valid email address."));
const optionalUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v), "Enter a valid web address.");

export const personalSchema = z.object({
  firstName: required("Enter your first name."),
  lastName: required("Enter your last name."),
  email,
  phone: z.string().trim().regex(/^\+?[\d\s()-]{9,20}$/, "Enter a valid contact number."),
  country: required("Select your country."),
  province: required("Select your province."),
  city: required("Enter your city."),
  linkedin: optionalUrl,
  portfolio: optionalUrl,
});

const file = z.object({ name: z.string(), size: z.number() });

export const experienceSchema = z.object({
  // The ": boolean" stops TypeScript narrowing the type; an empty form holds null.
  cv: file.nullable().refine((v): boolean => v !== null, "Add your CV to continue."),
  qualification: required("Select your highest qualification."),
  years: required("Select your years of experience."),
  employer: z.string(),
  role: z.string(),
  previousEmployer: z.string(),
  previousRole: z.string(),
  answers: z.record(z.string(), required("Select an option.")),
  workAuthorised: required("Select an option."),
  notice: required("Select your notice period."),
  salaryExpectation: z.string(),
  documents: z.array(file),
  coverLetter: z.string().max(3000, "Keep your cover letter under 3000 characters."),
});

export type Personal = z.infer<typeof personalSchema>;
export type Experience = z.infer<typeof experienceSchema>;
