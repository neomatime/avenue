"use client";

import { CircleCheck, Info, X } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { createSeed } from "../mock-data/seed";
import type { Db, RoleId, User } from "../mock-data/types";

type Toast = { id: number; text: string; tone: "done" | "info" };

type Store = {
  db: Db;
  /** The signed-in demonstration user. */
  user: User;
  role: RoleId;
  setRole: (role: RoleId) => void;
  /** Applies a simulated service to the demo data and, optionally, confirms it. */
  run: (change: (db: Db, actor: string) => Db, message?: string) => void;
  notify: (text: string) => void;
  /** For controls that need a backend: say so instead of pretending. */
  unavailable: (what: string) => void;
};

const Context = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  // Held in memory only: a reload returns the demonstration to its starting data.
  const [db, setDb] = useState(createSeed);
  const [role, setRole] = useState<RoleId>("administrator");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const user = db.users[0]!;

  const push = useCallback((text: string, tone: Toast["tone"]) => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list.slice(-2), { id, text, tone }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 6000);
  }, []);
  const notify = useCallback((text: string) => push(text, "done"), [push]);
  const unavailable = useCallback((what: string) => push(`${what} is not available in this demonstration.`, "info"), [push]);
  const run = useCallback<Store["run"]>(
    (change, message) => {
      setDb((current) => change(current, current.users[0]!.name));
      if (message) push(message, "done");
    },
    [push],
  );

  const value = useMemo(() => ({ db, user, role, setRole, run, notify, unavailable }), [db, user, role, run, notify, unavailable]);

  return (
    <Context.Provider value={value}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-3 bottom-3 z-[70] flex flex-col items-end gap-2">
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto flex max-w-sm animate-menu items-start gap-3 rounded-lg border border-line bg-white px-4 py-3 text-sm shadow-raised">
            {toast.tone === "done" ? <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" /> : <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-blue" />}
            <span>{toast.text}</span>
            <button type="button" aria-label="Dismiss" onClick={() => setToasts((list) => list.filter((t) => t.id !== toast.id))} className="-mr-1 inline-flex size-6 items-center justify-center rounded hover:bg-ice-soft">
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        ))}
      </div>
    </Context.Provider>
  );
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
