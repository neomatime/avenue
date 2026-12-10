"use client";

import { Alert, Input, Spinner, buttonClass } from "@avenue/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { demoRequestRecovery } from "@/lib/mock-services/candidate";
import { email } from "@/lib/validation/application";

export function RecoverForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({ resolver: zodResolver(z.object({ email })), defaultValues: { email: "" } });

  return (
    <div className="space-y-5">
      {isSubmitSuccessful ? (
        // The wording never reveals whether the address is registered (CAR-AUTH-004).
        <Alert tone="success">If an account exists for that address, recovery instructions would be sent to it. This is a demonstration, so no email was sent.</Alert>
      ) : (
        <form method="post" noValidate onSubmit={handleSubmit(demoRequestRecovery)} className="space-y-4">
          <Input {...register("email")} label="Email address" type="email" autoComplete="off" icon={<Mail />} error={errors.email?.message} />
          <button type="submit" disabled={isSubmitting} className={buttonClass({ size: "lg", className: "w-full" })}>
            {isSubmitting ? <Spinner label="Requesting" /> : "Send recovery instructions"}
          </button>
        </form>
      )}
      <p className="text-center text-sm">
        <Link href="/sign-in" className="font-semibold text-blue">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
