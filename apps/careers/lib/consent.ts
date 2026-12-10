/** The visitor's cookie choice, kept in this browser's local storage. */
export type Consent = { preferences: boolean; analytics: boolean };

export const CONSENT_KEY = "avenue.cookies";
export const SAVED_KEY = "avenue.saved";

const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Consent | null } = { raw: null, value: null };

export function readConsent(): Consent | null {
  let raw: string | null;
  try {
    raw = localStorage.getItem(CONSENT_KEY);
  } catch {
    return cache.value;
  }
  if (raw !== cache.raw) {
    try {
      const parsed = raw ? (JSON.parse(raw) as Partial<Consent>) : null;
      cache = { raw, value: parsed && { preferences: parsed.preferences === true, analytics: parsed.analytics === true } };
    } catch {
      cache = { raw, value: null };
    }
  }
  return cache.value;
}

export function writeConsent(value: Consent) {
  cache = { raw: JSON.stringify(value), value };
  try {
    localStorage.setItem(CONSENT_KEY, cache.raw!);
    // Withdrawing the choice also removes what it covered.
    if (!value.preferences) localStorage.removeItem(SAVED_KEY);
  } catch {
    // Storage blocked: the choice lasts until reload.
  }
  listeners.forEach((l) => l());
}

export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
