"use client";

import { Alert, Checkbox, Input, Spinner, buttonClass } from "@avenue/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { demoSendVerification } from "@/lib/mock-services/candidate";
import { email } from "@/lib/validation/application";
import { PasswordInput } from "./password-input";

const schema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name."),
  lastName: z.string().trim().min(1, "Enter your last name."),
  email,
  password: z.string().min(8, "Use at least 8 characters."),
  privacy: z.boolean().refine(Boolean, "Acknowledge the privacy notice to continue."),
});

export function CreateAccountForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { firstName: "", lastName: "", email: "", password: "", privacy: false } });

  return (
    <div className="space-y-5">
      <Alert>
        <strong>Demonstration only.</strong> No account is created and nothing is stored. Do not enter a real password.
      </Alert>
      <form method="post"
        noValidate
        onSubmit={handleSubmit(async () => {
          await demoSendVerification();
          router.push("/verify-email");
        })}
        className="space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input {...register("firstName")} label="First name" autoComplete="given-name" icon={<User />} error={errors.firstName?.message} />
          <Input {...register("lastName")} label="Last name" autoComplete="family-name" icon={<User />} error={errors.lastName?.message} />
        </div>
        <Input {...register("email")} label="Email address" type="email" autoComplete="off" icon={<Mail />} error={errors.email?.message} />
        <PasswordInput {...register("password")} autoComplete="off" hint="At least 8 characters." error={errors.password?.message} />
        <Checkbox {...register("privacy")} error={errors.privacy?.message}>
          I have read the{" "}
          <Link href="/help/privacy-notice" target="_blank" className="text-blue underline">
            Privacy Notice
          </Link>
          .
        </Checkbox>
        <button type="submit" disabled={isSubmitting} className={buttonClass({ size: "lg", className: "w-full" })}>
          {isSubmitting ? <Spinner label="Creating account" /> : <>Create Account <ArrowRight aria-hidden="true" className="size-4" /></>}
        </button>
      </form>
      <p className="text-center text-sm">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-blue">
          Sign in
        </Link>
      </p>
    </div>
  );
}
