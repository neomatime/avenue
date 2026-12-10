"use client";

import { Input, Select, buttonClass } from "@avenue/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Building2, Globe, Link2, Mail, MapPin, Phone, Save, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { personalSchema, type Personal } from "@/lib/validation/application";

export const provinces = ["Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo", "Mpumalanga", "North West", "Northern Cape", "Western Cape", "Outside South Africa"];
const countries = ["South Africa", "Botswana", "Eswatini", "Lesotho", "Namibia", "Zimbabwe", "Other"];

const empty: Personal = { firstName: "", lastName: "", email: "", phone: "", country: "", province: "", city: "", linkedin: "", portfolio: "" };

type Props = { defaults?: Partial<Personal>; onBack: () => void; onSave: (values: Personal) => void; onNext: (values: Personal) => void };

export function PersonalStep({ defaults, onBack, onSave, onNext }: Props) {
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<Personal>({ resolver: zodResolver(personalSchema), defaultValues: { ...empty, ...defaults } });
  const field = (name: keyof Personal) => ({ ...register(name), error: errors[name]?.message });

  return (
    <form method="post" noValidate onSubmit={handleSubmit(onNext)} className="rounded-lg border border-line bg-white p-5 sm:p-6">
      <h2 className="text-2xl">Personal Information</h2>
      <p className="mb-5 text-sm text-muted">Tell us a bit about yourself so we can get to know you better.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input {...field("firstName")} label="First name" required autoComplete="given-name" placeholder="Enter your first name" icon={<User />} />
        <Input {...field("lastName")} label="Last name" required autoComplete="family-name" placeholder="Enter your last name" icon={<User />} />
        <Input {...field("email")} label="Email address" type="email" required autoComplete="email" placeholder="Enter your email address" icon={<Mail />} />
        <Input {...field("phone")} label="Contact number" type="tel" required autoComplete="tel" placeholder="Enter your contact number" icon={<Phone />} />
        <Select {...field("country")} label="Country/Region" required autoComplete="country-name" icon={<Globe />}>
          <option value="">Select country/region</option>
          {countries.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
        <Select {...field("province")} label="Province" required icon={<MapPin />}>
          <option value="">Select province</option>
          {provinces.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </Select>
        <Input {...field("city")} label="City" required autoComplete="address-level2" placeholder="Enter city" icon={<Building2 />} />
        <span aria-hidden="true" className="hidden sm:block" />
        <Input {...field("linkedin")} label="LinkedIn profile" optional inputMode="url" placeholder="Paste your LinkedIn profile URL" icon={<Link2 />} />
        <Input {...field("portfolio")} label="Portfolio or website" optional inputMode="url" placeholder="Paste your portfolio or website URL" icon={<Link2 />} />
      </div>
      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-between">
        <button type="button" onClick={onBack} className={buttonClass({ variant: "outline" })}>
          <ArrowLeft aria-hidden="true" className="size-4" /> Back
        </button>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={() => onSave(getValues())} className={buttonClass({ variant: "outline" })}>
            <Save aria-hidden="true" className="size-4" /> Save & Exit
          </button>
          <button type="submit" className={buttonClass()}>
            Continue <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </form>
  );
}
