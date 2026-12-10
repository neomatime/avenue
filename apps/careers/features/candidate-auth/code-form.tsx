"use client";

import { Input, Spinner, buttonClass } from "@avenue/ui";
import { useState, type FormEvent } from "react";
import { demoSendVerification, demoVerifyCode } from "@/lib/mock-services/candidate";

/** Email-verification demonstration, shared by /verify-email and application submit. */
export function CodeForm({ onVerified, submitLabel = "Verify email" }: { onVerified: () => void; submitLabel?: string }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setBusy(true);
    if (await demoVerifyCode(code.trim())) onVerified();
    else setError("Enter the 6-digit code.");
    setBusy(false);
  };

  return (
    <form method="post" noValidate onSubmit={submit} className="space-y-4">
      <Input name="code" label="Verification code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} error={error} hint="Demonstration: no email is sent. Enter any 6 digits." />
      <button type="submit" disabled={busy} className={buttonClass({ className: "w-full" })}>
        {busy ? <Spinner label="Checking code" /> : submitLabel}
      </button>
      <button
        type="button"
        className={buttonClass({ variant: "link", size: "inline" })}
        onClick={async () => {
          await demoSendVerification();
          setNote("In the live product a new code would be sent. Nothing was sent in this demonstration.");
        }}
      >
        Resend code
      </button>
      <p role="status" className="text-sm text-muted empty:hidden">
        {note}
      </p>
    </form>
  );
}
