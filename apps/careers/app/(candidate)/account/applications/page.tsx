import type { Metadata } from "next";
import { AccountShell } from "@/components/candidate/account-shell";
import { ApplicationList } from "@/features/applications/application-list";

export const metadata: Metadata = { title: "My Applications" };

export default function Page() {
  return (
    <AccountShell title="My Applications" crumb="My Applications" text="Follow the progress of every role you have applied for.">
      <ApplicationList />
    </AccountShell>
  );
}
