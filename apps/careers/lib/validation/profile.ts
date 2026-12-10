import { z } from "zod";

const required = (message: string) => z.string().trim().min(1, message);
const notBefore = (start: string, end: string) => !end || !start || end >= start;

export const detailsSchema = z.object({
  firstName: required("Enter your first name."),
  lastName: required("Enter your last name."),
  phone: z.string().trim().regex(/^\+?[\d\s()-]{9,20}$/, "Enter a valid contact number."),
  country: required("Select your country."),
  province: required("Select your province."),
  city: required("Enter your city."),
});

export const summarySchema = z.object({ summary: z.string().trim().max(800, "Keep your summary under 800 characters.") });

export const keyDetailsSchema = z.object({
  yearsExperience: z.string(),
  employmentType: z.string(),
  availability: z.string(),
});

export const jobSchema = z
  .object({
    role: required("Enter your job title."),
    employer: required("Enter the employer."),
    location: z.string().trim(),
    type: required("Select the employment type."),
    start: required("Select the start month."),
    end: z.string(),
    description: z.string().trim().max(600, "Keep the description under 600 characters."),
  })
  .refine((v) => notBefore(v.start, v.end), { path: ["end"], message: "End month cannot be before the start month." });

export const educationSchema = z
  .object({
    qualification: required("Enter the qualification."),
    institution: required("Enter the institution."),
    startYear: z.string(),
    endYear: required("Select the year completed or expected."),
  })
  .refine((v) => notBefore(v.startYear, v.endYear), { path: ["endYear"], message: "End year cannot be before the start year." });

export const certificationSchema = z
  .object({
    name: required("Enter the certification name."),
    issuer: required("Enter the issuing organisation."),
    issued: required("Select the month issued."),
    expires: z.string(),
  })
  .refine((v) => notBefore(v.issued, v.expires), { path: ["expires"], message: "Expiry cannot be before the issue month." });

export const skillSchema = z.object({
  name: required("Enter a skill.").pipe(z.string().max(40, "Keep each skill under 40 characters.")),
  group: z.enum(["Technical", "Professional"]),
});

export const preferencesSchema = z.object({
  interests: z.string().trim().max(200, "Keep this under 200 characters."),
  availability: z.string(),
  employmentType: z.string(),
  arrangements: z.array(z.string()),
  locations: z.array(z.string()),
});

export const documentSchema = z.object({
  name: required("Enter a file name.").pipe(z.string().regex(/\.(pdf|docx)$/i, "Keep the .pdf or .docx ending.")),
  kind: z.enum(["CV", "Supporting document"]),
});

/** Adds https:// when missing. Only ever returns an http(s) address or an empty string. */
export const toWebUrl = (value: string) => {
  const trimmed = value.trim();
  return !trimmed || /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

export const linkedinSchema = z.object({
  url: required("Enter your LinkedIn profile address.").pipe(
    z.string().regex(/^(https?:\/\/)?([a-z]{2,3}\.)?linkedin\.com\/in\/[\w%-]+\/?$/i, "Use the form linkedin.com/in/your-name."),
  ),
});

export const websiteSchema = z.object({
  url: required("Enter your website address.").pipe(z.string().regex(/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i, "Enter a valid web address.")),
});
