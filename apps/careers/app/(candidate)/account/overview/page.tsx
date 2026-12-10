import type { Metadata } from "next";
import { AccountShell } from "@/components/candidate/account-shell";
import { Overview } from "@/features/candidate-profile/overview";

export const metadata: Metadata = { title: "Overview" };

export default function Page() {
  return (
    <AccountShell title="Your Overview" crumb="Overview" text="Your applications, saved roles and documents in one place.">
      <Overview />
    </AccountShell>
  );
}
