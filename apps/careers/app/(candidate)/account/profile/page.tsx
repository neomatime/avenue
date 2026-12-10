import type { Metadata } from "next";
import { AccountShell } from "@/components/candidate/account-shell";
import { ProfileForm } from "@/features/candidate-profile/profile-form";

export const metadata: Metadata = { title: "My Profile" };

export default function Page() {
  return (
    <AccountShell title="My Profile" crumb="My Profile" text="Keep your details up to date for your next application.">
      <ProfileForm />
    </AccountShell>
  );
}
