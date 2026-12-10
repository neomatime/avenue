"use client";

/**
 * Demonstration state. Only saved opportunity IDs are written to localStorage.
 * Drafts, applications and personal details stay in memory and are lost on reload.
 */
import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { candidate, savedSeed, seedApplications, seedCareer, seedDocuments, seedMeetings } from "@/lib/mock-data/candidate";
import { DEMO_TODAY } from "@/lib/mock-data/opportunities";
import type { Application, CandidateDocument, Career, Meeting } from "@/lib/mock-data/types";
import type { Experience, Personal } from "@/lib/validation/application";
import { SAVED_KEY as KEY, readConsent } from "@/lib/consent";

const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Record<string, string> } = { raw: null, value: savedSeed };

function readSaved() {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cache.value;
  }
  // Preferences refused: the list lives in memory only.
  if (raw === null && readConsent()?.preferences === false) return cache.value;
  if (raw !== cache.raw) {
    try {
      cache = { raw, value: raw ? (JSON.parse(raw) as Record<string, string>) : savedSeed };
    } catch {
      cache = { raw, value: savedSeed };
    }
  }
  return cache.value;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function writeSaved(next: Record<string, string>) {
  const keep = readConsent()?.preferences !== false;
  cache = { raw: keep ? JSON.stringify(next) : null, value: next };
  try {
    if (keep) localStorage.setItem(KEY, cache.raw!);
  } catch {
    // Storage blocked: the choice lasts until reload.
  }
  listeners.forEach((l) => l());
}

const never = () => () => {};
/** False during server rendering and hydration, true afterwards. */
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);

export function useSaved() {
  const saved = useSyncExternalStore(subscribe, readSaved, () => savedSeed);
  return {
    saved,
    toggle(slug: string) {
      const next = { ...saved };
      if (next[slug]) delete next[slug];
      else next[slug] = DEMO_TODAY;
      writeSaved(next);
    },
  };
}

export type Draft = { personal?: Personal; experience?: Experience };
export type DemoDocument = CandidateDocument;

function useDemoStore() {
  const [signedIn, setSignedIn] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState(candidate);
  const [career, setCareer] = useState<Career>(seedCareer);
  const [documents, setDocuments] = useState<DemoDocument[]>(seedDocuments);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [applications, setApplications] = useState<Application[]>(seedApplications);

  const [meetings, setMeetings] = useState<Meeting[]>(seedMeetings);

  return useMemo(
    () => ({
      signedIn,
      setSignedIn,
      verifiedEmail,
      setVerifiedEmail,
      profile,
      setProfile,
      career,
      setCareer,
      documents,
      setDocuments,
      meetings,
      setMeetings,
      drafts,
      saveDraft(slug: string, patch: Draft) {
        setDrafts((all) => ({ ...all, [slug]: { ...all[slug], ...patch } }));
      },
      discardDraft(slug: string) {
        setDrafts((all) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== slug)));
      },
      applications,
      addApplication(application: Application) {
        setApplications((all) => [application, ...all]);
      },
      withdraw(reference: string) {
        setApplications((all) => all.map((a) => (a.reference === reference ? { ...a, withdrawn: true } : a)));
      },
    }),
    [signedIn, verifiedEmail, profile, career, documents, drafts, applications, meetings],
  );
}

const Context = createContext<ReturnType<typeof useDemoStore> | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  return <Context.Provider value={useDemoStore()}>{children}</Context.Provider>;
}

export function useDemo() {
  const value = useContext(Context);
  if (!value) throw new Error("useDemo must be used inside DemoProvider");
  return value;
}
