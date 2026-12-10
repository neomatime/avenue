import type { Metadata } from "next";
import { AccountShell } from "@/components/candidate/account-shell";
import { Notifications } from "@/features/notifications/notifications";

export const metadata: Metadata = { title: "Notifications & Settings" };

export default function Page() {
  return (
    <AccountShell title="Notifications" crumb="Notifications & Settings" text="Choose what you hear about and review your account settings.">
      <Notifications />
    </AccountShell>
  );
}
