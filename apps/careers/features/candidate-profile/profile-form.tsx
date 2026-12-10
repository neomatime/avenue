"use client";

import { Alert, Input, Select, Spinner, buttonClass } from "@avenue/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useDemo } from "@/features/demo-state";
import { provinces } from "@/features/applications/personal-step";
import { demoSaveProfile } from "@/lib/mock-services/candidate";
import { personalSchema, type Personal } from "@/lib/validation/application";

export function ProfileForm() {
  const { profile, setProfile } = useDemo();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isSubmitSuccessful, isDirty },
  } = useForm<Personal>({ resolver: zodResolver(personalSchema), defaultValues: profile });
  const field = (name: keyof Personal) => ({ ...register(name), error: errors[name]?.message });

  return (
    <form method="post"
      noValidate
      onSubmit={handleSubmit(async (values) => {
        await demoSaveProfile();
        setProfile({ ...profile, ...values });
        reset(values, { keepIsSubmitSuccessful: true });
      })}
      className="rounded-lg border border-line bg-white p-5 sm:p-6"
    >
      <h2 className="mb-4 text-2xl">Profile details</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input {...field("firstName")} label="First name" required />
        <Input {...field("lastName")} label="Last name" required />
        <Input {...field("email")} label="Email address" type="email" required readOnly hint="Changing your email will require verification." />
        <Input {...field("phone")} label="Contact number" type="tel" required />
        <Input {...field("country")} label="Country/Region" required />
        <Select {...field("province")} label="Province" required>
          {provinces.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </Select>
        <Input {...field("city")} label="City" required />
        <Input {...field("linkedin")} label="LinkedIn profile" optional />
        <Input {...field("portfolio")} label="Portfolio or website" optional />
      </div>
      {isSubmitSuccessful && !isDirty && (
        <Alert tone="success" className="mt-4">
          Profile updated for this demonstration. Nothing was sent to a server.
        </Alert>
      )}
      <button type="submit" disabled={isSubmitting} className={buttonClass({ className: "mt-5" })}>
        {isSubmitting ? <Spinner label="Saving" /> : "Save changes"}
      </button>
    </form>
  );
}
