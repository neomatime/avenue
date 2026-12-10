import type { Metadata } from "next";
import { AuthSplit } from "@/components/authentication/auth-split";
import { RecoverForm } from "@/features/candidate-auth/recover-form";

export const metadata: Metadata = { title: "Account Recovery" };

export default function Page() {
  return (
    <AuthSplit title="Let’s get you back in" text="Recover access to your applications, saved opportunities and profile." image="/images/auth-architecture.webp" eyebrow="Account Recovery" heading="Recover your account" intro="Enter your email address and we’ll help you regain access.">
      <RecoverForm />
    </AuthSplit>
  );
}
