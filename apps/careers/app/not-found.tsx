import { buttonClass } from "@avenue/ui";
import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";

export default function NotFound() {
  return (
    <SiteShell>
      <div className="container-page py-24 text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-2 text-4xl">We couldn’t find that page</h1>
        <p className="mt-3 text-muted">The role may have been removed, or the address is incorrect.</p>
        <Link href="/opportunities" className={buttonClass({ className: "mt-6" })}>
          Explore Opportunities
        </Link>
      </div>
    </SiteShell>
  );
}
