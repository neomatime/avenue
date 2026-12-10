import type { Metadata } from "next";
import { AuthSplit } from "@/components/authentication/auth-split";
import { CreateAccountForm } from "@/features/candidate-auth/create-account-form";

export const metadata: Metadata = { title: "Create Account" };

export default function Page() {
  return (
    <AuthSplit title="Build what’s next with HIMARK" text="Create your profile once, apply for roles and keep track of every application." image="/images/auth-portrait.webp" eyebrow="Create Account" heading="Get started" intro="Create your AVENUE Careers account.">
      <CreateAccountForm />
    </AuthSplit>
  );
}
