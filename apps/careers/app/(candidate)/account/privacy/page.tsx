import type { Metadata } from "next";
import Link from "next/link";
import { AccountShell } from "@/components/candidate/account-shell";

export const metadata: Metadata = { title: "Privacy & Security" };

const cards = [
  { title: "Who can see your profile", text: "Your profile is private. There is no public profile, no directory and no way for other candidates to see it." },
  { title: "What is shared when you apply", text: "Only the details and documents you review and submit with an application are meant to reach the hiring team." },
  { title: "Password and sign-in sessions", text: "These need the secure account service, which is not part of this demonstration." },
  { title: "Your data", text: "Requests to access, correct or delete personal information will be available once real accounts exist. Nothing you enter here is sent or stored on a server." },
];

export default function Page() {
  return (
    <AccountShell title="Privacy & Security" crumb="Privacy & Security" text="How your candidate information is kept private.">
      <div className="space-y-4">
        {cards.map((card) => (
          <section key={card.title} className="rounded-lg border border-line bg-white p-5 sm:p-6">
            <h2 className="text-2xl">{card.title}</h2>
            <p className="mt-1 text-sm text-muted">{card.text}</p>
          </section>
        ))}
        <Link href="/help/privacy-notice" className="inline-flex min-h-8 items-center text-sm font-semibold text-blue">
          Read the Privacy Notice
        </Link>
      </div>
    </AccountShell>
  );
}
