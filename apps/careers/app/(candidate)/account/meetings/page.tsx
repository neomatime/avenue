import type { Metadata } from "next";
import { AccountShell } from "@/components/candidate/account-shell";
import { Meetings } from "@/features/meetings/meetings";

export const metadata: Metadata = { title: "Meetings" };

export default function Page() {
  return (
    <AccountShell title="Meetings" crumb="Meetings" text="Your interview invitations and online meetings.">
      <Meetings />
    </AccountShell>
  );
}
