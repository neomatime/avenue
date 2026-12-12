"use client";

import { Input, Overlay, Spinner, buttonClass, cn } from "@avenue/ui";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { startSession } from "@/lib/mock-services/session";

function Lockup({ tone }: { tone: "white" | "navy" }) {
  return (
    <p className={cn("flex items-center gap-3 sm:gap-5", tone === "white" ? "text-white" : "text-navy")}>
      <Image src={`/brand/avenue-wordmark-${tone}.png`} alt="AVENUE" width={210} height={72} priority className="-ml-2 h-12 w-auto sm:-ml-3 sm:h-16" />
      <span aria-hidden="true" className="h-8 w-px bg-current opacity-40" />
      <span className="text-xs font-semibold tracking-[0.42em] sm:text-sm">TALENT</span>
    </p>
  );
}

/** Microsoft's four squares. */
const Microsoft = () => (
  <svg aria-hidden="true" viewBox="0 0 21 21" className="size-6">
    <path fill="#f25022" d="M0 0h10v10H0z" />
    <path fill="#7fba00" d="M11 0h10v10H11z" />
    <path fill="#00a4ef" d="M0 11h10v10H0z" />
    <path fill="#ffb900" d="M11 11h10v10H11z" />
  </svg>
);

const primary = buttonClass({ className: "min-h-14 w-full text-base" });

export function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [keep, setKeep] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [busy, setBusy] = useState<"microsoft" | "password" | null>(null);
  const [forgot, setForgot] = useState(false);

  const enter = (how: "microsoft" | "password") => {
    setBusy(how);
    // A short pause stands in for the round trip to a sign-in service.
    setTimeout(() => {
      startSession(keep);
      router.replace("/overview");
    }, 600);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = {
      email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()) ? undefined : "Enter an email address such as name@company.co.za.",
      password: password ? undefined : "Enter your password.",
    };
    setErrors(found);
    if (!found.email && !found.password) enter("password");
  };

  return (
    <main id="main" className="grid min-h-dvh bg-canvas lg:grid-cols-[minmax(0,1.3fr)_minmax(28rem,1fr)]">
      <section aria-label="About AVENUE Talent" className="relative isolate hidden overflow-hidden bg-navy-deep text-white lg:block">
        <Image src="/brand/sign-in.webp" alt="" fill priority sizes="60vw" className="settle -z-10 object-cover object-[72%_50%]" />
        <div className="stagger sticky top-0 flex h-dvh flex-col px-[8%] py-[clamp(2rem,12vh,8rem)]">
          <Lockup tone="white" />
          <h2 className="mt-[clamp(2rem,11vh,7rem)] max-w-[6.2em] text-5xl font-light leading-[1.12] xl:text-6xl">Recruit, manage and grow talent.</h2>
          <p className="mt-6 max-w-sm text-lg font-light text-white/85">The talent platform for strategic, efficient and people-first recruitment.</p>
          <span aria-hidden="true" className="mt-10 h-1 w-16 bg-pale/70" />
        </div>
      </section>

      <section aria-labelledby="sign-in-heading" className="flex flex-col justify-center px-6 py-[clamp(1.25rem,3.5vh,2.5rem)] sm:px-12">
        <div className="stagger mx-auto w-full max-w-md">
          <Lockup tone="navy" />
          <div className="mt-[clamp(1.25rem,4.5vh,4rem)]">
            <h1 id="sign-in-heading" className="text-3xl font-normal text-navy sm:text-4xl">
              Sign in to AVENUE Talent
            </h1>
            <p className="mt-2 text-base text-muted">Access your recruitment workspace.</p>
          </div>

          <div className="mt-6">
            <button type="button" disabled={!!busy} onClick={() => enter("microsoft")} className={primary}>
              {busy === "microsoft" ? <Spinner label="Signing in" /> : <Microsoft />} Continue with Microsoft
            </button>
            <p className="my-6 flex items-center gap-8 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or</p>

            {/* method="post" keeps the password out of the address bar if this is sent before the page is ready. */}
            <form method="post" noValidate onSubmit={submit} className="space-y-4">
              <Input label="Email address" type="email" autoComplete="username" placeholder="Enter your email address" icon={<Mail />} error={errors.email} value={email} onChange={(e) => setEmail(e.target.value)} className="[&_input]:min-h-14" />
              <Input
                label="Password"
                type={shown ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                icon={<Lock />}
                error={errors.password}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="[&_input]:min-h-14"
                trailing={
                  <button type="button" aria-pressed={shown} aria-label="Show password" onClick={() => setShown(!shown)} className="mr-1.5 mt-1.5 inline-flex size-11 items-center justify-center rounded-md text-muted transition-colors hover:bg-ice-soft">
                    {shown ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
                  </button>
                }
              />
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <label className="flex min-h-11 cursor-pointer items-center gap-3">
                  <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className="size-5 accent-navy" />
                  Keep me signed in
                </label>
                <button type="button" onClick={() => setForgot(true)} className="min-h-11 font-medium text-blue hover:underline">
                  Forgot password?
                </button>
              </div>
              <button type="submit" disabled={!!busy} className={primary}>
                {busy === "password" ? <Spinner label="Signing in" /> : "Sign in"} <ArrowRight aria-hidden="true" className="size-5" />
              </button>
            </form>
          </div>

          <div className="mt-5 text-center">
            <p className="text-sm">
              Part of the AVENUE ecosystem by <strong className="font-bold">HIMARK.</strong>
            </p>
            <p className="mt-2 text-xs text-muted">Demonstration: any email and password will do. Nothing is sent or saved.</p>
          </div>
        </div>
      </section>

      <Overlay open={forgot} onOpenChange={setForgot} title="Forgot password?" description="Password recovery is not available in this demonstration. No email will be sent.">
        <button type="button" onClick={() => setForgot(false)} className={buttonClass({ className: "w-full" })}>
          Back to sign in
        </button>
      </Overlay>
    </main>
  );
}
