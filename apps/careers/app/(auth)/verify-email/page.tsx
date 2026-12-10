import type { Metadata } from "next";
import { AuthSplit } from "@/components/authentication/auth-split";
import { VerifyEmail } from "@/features/candidate-auth/verify-email";

export const metadata: Metadata = { title: "Email Verification" };

export default function Page() {
  return (
    <AuthSplit title="One quick check" text="Verifying your email protects your account and your applications." image="/images/auth-architecture.webp" eyebrow="Email Verification" heading="Check your email" intro="Enter the 6-digit code for your email address.">
      <VerifyEmail />
    </AuthSplit>
  );
}
