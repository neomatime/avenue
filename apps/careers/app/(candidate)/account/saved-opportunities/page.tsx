import type { Metadata } from "next";
import { AccountShell } from "@/components/candidate/account-shell";
import { SavedList } from "@/features/saved-opportunities/saved-list";

export const metadata: Metadata = { title: "Saved Opportunities" };

export default function Page() {
  return (
    <AccountShell title="Saved Opportunities" crumb="Saved Opportunities" text="Keep track of roles you’re interested in and come back to them anytime.">
      <SavedList />
    </AccountShell>
  );
}
