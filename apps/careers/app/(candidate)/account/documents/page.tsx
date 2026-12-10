import type { Metadata } from "next";
import { AccountShell } from "@/components/candidate/account-shell";
import { Documents } from "@/features/documents/documents";

export const metadata: Metadata = { title: "My Documents" };

export default function Page() {
  return (
    <AccountShell title="My Documents" crumb="My Documents" text="Manage your CV and supporting documents.">
      <Documents />
    </AccountShell>
  );
}
