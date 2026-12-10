import type { ReactNode } from "react";
import { cn } from "./cn";

export const control =
  "min-h-11 w-full rounded-md border border-line-strong/70 bg-white text-sm text-ink transition-[border-color,box-shadow] duration-300 placeholder:text-muted hover:border-navy/60 focus:border-navy aria-[invalid=true]:border-danger";

export type FieldMeta = { label: string; error?: string; hint?: string; optional?: boolean; icon?: ReactNode; hideLabel?: boolean };

export function Field({
  id,
  label,
  error,
  hint,
  optional,
  required,
  icon,
  hideLabel,
  className,
  children,
}: FieldMeta & { id: string; required?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className={cn("mb-1.5 block text-sm font-medium", hideLabel && "sr-only")}>
        {label}
        {required && (
          <span aria-hidden="true" className="text-blue">
            {" "}
            *
          </span>
        )}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      <div className="relative">
        {icon && (
          <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink [&>svg]:size-4.5">
            {icon}
          </span>
        )}
        {children}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm text-danger">
      {message}
    </p>
  );
}

export const describe = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;
