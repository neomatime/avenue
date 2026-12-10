import { cn } from "@avenue/ui";
import Image from "next/image";
import Link from "next/link";
import { tenant } from "@/lib/configuration/tenant";

/** The approved AVENUE wordmark artwork. Never re-typeset it. */
export function Logo({ tone = "navy", className }: { tone?: "navy" | "white"; className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex min-h-11 items-center gap-3", className)}>
      <Image {...tenant.logo[tone]} alt="AVENUE" priority className="h-4 w-auto sm:h-4.5" />
      <span aria-hidden="true" className={cn("h-5 w-px", tone === "white" ? "bg-white/40" : "bg-line-strong/50")} />
      <span className={cn("text-xs font-bold uppercase tracking-[0.16em]", tone === "white" ? "text-white" : "text-blue")}>Careers</span>
    </Link>
  );
}
