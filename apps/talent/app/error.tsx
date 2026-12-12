"use client";

import { buttonClass } from "@avenue/ui";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="rounded-lg border border-line bg-white p-10 text-center">
      <h1 className="text-3xl text-navy">Something went wrong</h1>
      <p className="mt-2 text-sm text-muted">This page could not be shown.</p>
      <button type="button" onClick={reset} className={buttonClass({ className: "mt-5" })}>
        Try again
      </button>
    </div>
  );
}
