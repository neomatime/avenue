import { CircleAlert, CircleCheck, Info, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./cn";

export function Badge({ tone = "ice", className, children }: { tone?: "ice" | "success" | "neutral" | "danger"; className?: string; children: ReactNode }) {
  const tones = {
    ice: "bg-ice text-blue",
    success: "bg-success-soft text-success",
    neutral: "bg-canvas text-muted ring-1 ring-line",
    danger: "bg-danger-soft text-danger",
  };
  return <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", tones[tone], className)}>{children}</span>;
}

export function Alert({ tone = "info", className, children }: { tone?: "info" | "success" | "danger"; className?: string; children: ReactNode }) {
  const Icon = tone === "success" ? CircleCheck : tone === "danger" ? CircleAlert : Info;
  const tones = { info: "bg-ice-soft text-ink", success: "bg-success-soft text-success", danger: "bg-danger-soft text-danger" };
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cn("flex items-start gap-3 rounded-lg px-4 py-3 text-sm", tones[tone], className)}>
      <Icon aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-blue" />
      <div>{children}</div>
    </div>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-2">
      <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-lg bg-ice-soft", className)} />;
}

export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-line bg-white px-6 py-12 text-center">
      {icon && <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-lg bg-ice-soft text-blue">{icon}</div>}
      <h3 className="text-2xl font-light">{title}</h3>
      {children && <p className="mx-auto mt-2 max-w-md text-sm text-muted">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Tooltip({ text, children }: { text: string; children: ReactNode }) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-sm bg-navy-deep px-2 py-1 text-xs text-white group-focus-within/tip:block group-hover/tip:block"
      >
        {text}
      </span>
    </span>
  );
}
