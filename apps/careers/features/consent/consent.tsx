"use client";

import { Alert, Checkbox, buttonClass, usePresence } from "@avenue/ui";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useHydrated } from "@/features/demo-state";
import { readConsent, subscribeConsent, writeConsent, type Consent } from "@/lib/consent";

const useConsent = () => useSyncExternalStore(subscribeConsent, readConsent, () => null);
const all: Consent = { preferences: true, analytics: true };
const necessary: Consent = { preferences: false, analytics: false };

/** Shown until a choice is made. It does not block the page, and refusing is as easy as accepting. */
export function CookieBanner() {
  const consent = useConsent();
  // The server cannot know the choice, so render nothing until the browser has read it.
  const hydrated = useHydrated();
  const banner = usePresence(hydrated && !consent);
  if (!banner.present) return null;

  return (
    <section {...banner.props} data-cookie-banner aria-label="Cookie notice" className="banner sticky bottom-0 z-40 border-t border-line bg-white shadow-raised">
      <div className="container-page flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:gap-8">
        <p className="flex-1 text-sm">
          <strong className="font-semibold">Your privacy.</strong> We use necessary browser storage to run this site. With your permission we also remember your preferences and, in future, measure how the site is used.{" "}
          <Link href="/help/cookies" className="text-blue underline underline-offset-2">
            Cookie settings
          </Link>
        </p>
        <div className="grid shrink-0 grid-cols-2 gap-3">
          <button type="button" onClick={() => writeConsent(necessary)} className={buttonClass({ variant: "outline" })}>
            Necessary only
          </button>
          <button type="button" onClick={() => writeConsent(all)} className={buttonClass()}>
            Accept all
          </button>
        </div>
      </div>
    </section>
  );
}

const categories = [
  { key: null, title: "Strictly necessary", text: "Remembers your cookie choice and keeps the site working. Always on." },
  { key: "preferences", title: "Preferences", text: "Remembers your saved opportunities on this device between visits. If off, they are forgotten when you leave or reload." },
  { key: "analytics", title: "Analytics", text: "Would help us understand which pages are useful. No analytics tool is installed today; your choice is recorded for when one is." },
] as const;

function Form({ initial }: { initial: Consent }) {
  const [choice, setChoice] = useState(initial);
  const [saved, setSaved] = useState(false);
  // The choice can also change from the banner while this page is open.
  const [seen, setSeen] = useState(initial);
  if (seen !== initial) {
    setSeen(initial);
    setChoice(initial);
  }
  const save = (value: Consent) => {
    setChoice(value);
    writeConsent(value);
    setSaved(true);
  };

  return (
    <form
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        save(choice);
      }}
      className="mt-6 rounded-xl border border-line bg-white p-5 shadow-soft sm:p-6"
    >
      <h2 className="text-2xl">Your cookie choices</h2>
      <ul className="mt-3 divide-y divide-line">
        {categories.map(({ key, title, text }) => (
          <li key={title} className="py-3">
            <Checkbox
              name={key ?? "necessary"}
              checked={key ? choice[key] : true}
              disabled={!key}
              onChange={(e) => {
                if (!key) return;
                setChoice({ ...choice, [key]: e.target.checked });
                setSaved(false);
              }}
            >
              <span className="font-semibold">{title}</span>
            </Checkbox>
            <p className="pl-8 text-sm text-muted">{text}</p>
          </li>
        ))}
      </ul>
      {saved && <Alert tone="success">Your cookie choices are saved on this device.</Alert>}
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="submit" className={buttonClass()}>
          Save choices
        </button>
        <button type="button" onClick={() => save(all)} className={buttonClass({ variant: "outline" })}>
          Accept all
        </button>
        <button type="button" onClick={() => save(necessary)} className={buttonClass({ variant: "outline" })}>
          Necessary only
        </button>
      </div>
    </form>
  );
}

export function CookieSettings() {
  const consent = useConsent();
  return <Form initial={consent ?? necessary} />;
}
