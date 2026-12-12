import Link from "next/link";
import { buttonClass } from "@avenue/ui";

export default function NotFound() {
  return (
    <div className="rounded-lg border border-line bg-white p-10 text-center">
      <h1 className="text-3xl text-navy">Page not found</h1>
      <p className="mt-2 text-sm text-muted">That address does not exist in AVENUE Talent.</p>
      <Link href="/overview" className={buttonClass({ className: "mt-5" })}>
        Go to Overview
      </Link>
    </div>
  );
}
