"use client";

import { Alert, Checkbox, Input, Spinner, buttonClass } from "@avenue/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useDemo } from "@/features/demo-state";
import { demoSignIn } from "@/lib/mock-services/candidate";
import { email } from "@/lib/validation/application";
import { PasswordInput } from "./password-input";

const schema = z.object({ email, password: z.string().min(1, "Enter your password."), remember: z.boolean() });

export function SignInForm() {
  const router = useRouter();
  const { setSignedIn } = useDemo();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: "", password: "", remember: false } });

  const enter = async () => {
    await demoSignIn();
    setSignedIn(true);
    router.push("/account/overview");
  };

  return (
    <div className="space-y-5">
      <Alert>
        <strong>Demonstration sign-in.</strong> No account is checked. Use any email and any password — never a real one.
      </Alert>
      <button type="button" onClick={() => void enter()} className={buttonClass({ variant: "outline", className: "w-full justify-between" })}>
        <span className="flex items-center gap-4">
          <span aria-hidden="true" className="grid grid-cols-2 gap-0.5">
            {["#f25022", "#7fba00", "#00a4ef", "#ffb900"].map((colour) => (
              <span key={colour} className="size-2.5" style={{ background: colour }} />
            ))}
          </span>
          Continue with Microsoft (demo)
        </span>
        <ArrowRight aria-hidden="true" className="size-4" />
      </button>
      <p className="flex items-center gap-4 text-xs uppercase text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or</p>
      <form method="post" noValidate onSubmit={handleSubmit(enter)} className="space-y-4">
        <Input {...register("email")} label="Email address" type="email" autoComplete="off" placeholder="Enter your email address" icon={<Mail />} error={errors.email?.message} />
        <PasswordInput {...register("password")} autoComplete="off" placeholder="Enter your password" error={errors.password?.message} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Checkbox {...register("remember")}>Keep me signed in</Checkbox>
          <Link href="/recover-account" className={buttonClass({ variant: "link", size: "inline" })}>
            Forgot your password?
          </Link>
        </div>
        <button type="submit" disabled={isSubmitting} className={buttonClass({ size: "lg", className: "w-full" })}>
          {isSubmitting ? <Spinner label="Signing in" /> : <>Sign In <ArrowRight aria-hidden="true" className="size-4" /></>}
        </button>
      </form>
      <p className="text-center text-sm">
        New to AVENUE?{" "}
        <Link href="/create-account" className="font-semibold text-blue">
          Create an account
        </Link>
      </p>
      <p className="border-t border-line pt-4 text-center text-sm">
        Need help signing in?{" "}
        <Link href="/help/trouble-signing-in" className="font-semibold text-blue">
          Visit the Help Centre
        </Link>
      </p>
    </div>
  );
}
