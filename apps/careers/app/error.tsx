"use client";

import { buttonClass } from "@avenue/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="container-page py-24 text-center" role="alert">
      <h1 className="text-4xl">Something went wrong</h1>
      <p className="mt-3 text-muted">We couldn’t load this page. Please try again.</p>
      <button type="button" onClick={reset} className={buttonClass({ className: "mt-6" })}>
        Try again
      </button>
    </main>
  );
}
