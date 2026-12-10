"use client";

import { Alert } from "@avenue/ui";
import Link from "next/link";
import { useDemo } from "@/features/demo-state";

export function DraftNotice({ slug }: { slug: string }) {
  const { drafts } = useDemo();
  if (!drafts[slug]) return null;
  return (
    <Alert>
      You have an unfinished application for this role, kept until you close or reload this tab.{" "}
      <Link href={`/opportunities/${slug}/apply`} className="font-semibold text-blue underline">
        Resume application
      </Link>
    </Alert>
  );
}
