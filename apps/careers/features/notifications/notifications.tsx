"use client";

import { Alert, Checkbox, buttonClass, cn } from "@avenue/ui";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { formatDate } from "@/lib/format";
import { seedNotifications } from "@/lib/mock-data/candidate";

const preferences = [
  { id: "status", label: "Application status updates", on: true },
  { id: "alerts", label: "Job alerts for roles that match my interests", on: false },
  { id: "news", label: "News about careers and development at HIMARK", on: false },
];

export function Notifications() {
  const [saved, setSaved] = useState(false);
  const [prefs, setPrefs] = useState(() => Object.fromEntries(preferences.map((p) => [p.id, p.on])));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSaved(true);
  };

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-3 text-2xl">Notifications</h2>
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {seedNotifications.map((n) => (
            <li key={n.id}>
              <Link href={n.href} className="flex gap-3 px-5 py-4 hover:bg-ice-soft">
                <span aria-hidden="true" className={cn("mt-2 size-2 shrink-0 rounded-full", n.unread ? "bg-blue" : "bg-transparent")} />
                <span>
                  <span className="block text-sm font-semibold">
                    {n.title}
                    {n.unread && <span className="sr-only"> (unread)</span>}
                  </span>
                  <span className="block text-sm">{n.text}</span>
                  <span className="text-xs text-muted">{formatDate(n.date)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <form onSubmit={submit} className="space-y-3 rounded-lg border border-line bg-white p-5 sm:p-6">
        <h2 className="text-2xl">Notification preferences</h2>
        {preferences.map((p) => (
          <Checkbox
            key={p.id}
            name={p.id}
            checked={prefs[p.id]}
            onChange={(e) => {
              setPrefs({ ...prefs, [p.id]: e.target.checked });
              setSaved(false);
            }}
          >
            {p.label}
          </Checkbox>
        ))}
        {saved && <Alert tone="success">Preferences updated for this demonstration.</Alert>}
        <button type="submit" className={buttonClass()}>
          Save preferences
        </button>
      </form>

      <section className="rounded-lg border border-line bg-white p-5 sm:p-6">
        <h2 className="text-2xl">Account & privacy settings</h2>
        <p className="mt-1 text-sm text-muted">Password, sign-in sessions, data access and deletion requests need the secure account service, which is not part of this demonstration.</p>
        <ul className="mt-3 flex flex-wrap gap-x-6">
          <li>
            <Link href="/help/privacy-notice" className="inline-flex min-h-8 items-center text-sm font-semibold text-blue">
              Privacy Notice
            </Link>
          </li>
          <li>
            <Link href="/recover-account" className="inline-flex min-h-8 items-center text-sm font-semibold text-blue">
              Account recovery
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
