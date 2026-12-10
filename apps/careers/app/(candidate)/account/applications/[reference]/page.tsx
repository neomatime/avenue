import type { Metadata } from "next";
import { AccountShell } from "@/components/candidate/account-shell";
import { ApplicationDetail } from "@/features/applications/application-detail";

export const metadata: Metadata = { title: "Application Details" };

export default async function Page({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  return (
    <AccountShell title="Application Details" crumb="Application Details" text="Your submitted application and its current status.">
      <ApplicationDetail reference={reference} />
    </AccountShell>
  );
}
