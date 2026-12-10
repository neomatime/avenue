import type { Metadata } from "next";
import { AuthSplit } from "@/components/authentication/auth-split";
import { SignInForm } from "@/features/candidate-auth/sign-in-form";

export const metadata: Metadata = { title: "Sign In" };

export default function Page() {
  return (
    <AuthSplit title="Access Your Avenue Account" text="Track your applications, save opportunities and manage your career journey with HIMARK." image="/images/auth-architecture.webp" eyebrow="Sign In" heading="Welcome back" intro="Sign in to your AVENUE account.">
      <SignInForm />
    </AuthSplit>
  );
}
