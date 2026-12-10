"use client";

import { buttonClass, cn } from "@avenue/ui";
import { Bookmark } from "lucide-react";
import { useSaved } from "@/features/demo-state";

export function SaveButton({ slug, title, variant = "icon", className }: { slug: string; title: string; variant?: "icon" | "full"; className?: string }) {
  const { saved, toggle } = useSaved();
  const active = Boolean(saved[slug]);
  const icon = <Bookmark aria-hidden="true" className={cn("size-4.5", active && "fill-current")} />;

  if (variant === "full") {
    return (
      <button type="button" aria-pressed={active} onClick={() => toggle(slug)} className={buttonClass({ variant: "outline", className })}>
        {icon} {active ? "Saved" : "Save Opportunity"}
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`Save ${title}`}
      onClick={() => toggle(slug)}
      className={buttonClass({ variant: active ? "primary" : "outline", size: "icon", className })}
    >
      {icon}
    </button>
  );
}
