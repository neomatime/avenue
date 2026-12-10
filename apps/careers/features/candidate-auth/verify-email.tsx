"use client";

import { Alert, buttonClass } from "@avenue/ui";
import Link from "next/link";
import { useState } from "react";
import { useDemo } from "@/features/demo-state";
import { CodeForm } from "./code-form";

export function VerifyEmail() {
  const { setSignedIn } = useDemo();
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="space-y-5">
        <Alert tone="success">Email verification demonstrated. No real account was created.</Alert>
        <Link href="/account/overview" className={buttonClass({ size: "lg", className: "w-full" })}>
          Continue to my account
        </Link>
      </div>
    );
  }
  return (
    <CodeForm
      onVerified={() => {
        setSignedIn(true);
        setDone(true);
      }}
    />
  );
}
