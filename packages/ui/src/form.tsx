import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

const control =
  "min-h-11 w-full rounded-md border border-line-strong/70 bg-white text-sm text-ink placeholder:text-muted aria-[invalid=true]:border-danger";

type FieldMeta = { label: string; error?: string; hint?: string; optional?: boolean; icon?: ReactNode; hideLabel?: boolean };

function Field({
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

const describe = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

export function Input({
  label,
  error,
  hint,
  optional,
  icon,
  hideLabel,
  trailing,
  className,
  id,
  name,
  ...props
}: ComponentProps<"input"> & FieldMeta & { trailing?: ReactNode }) {
  const key = id ?? name ?? label;
  return (
    <Field {...{ label, error, hint, optional, icon, hideLabel, className }} id={key} required={props.required}>
      <input
        {...props}
        id={key}
        name={name}
        aria-invalid={!!error}
        aria-describedby={describe(key, error, hint)}
        className={cn(control, "px-3.5", icon && "pl-11", trailing && "pr-12")}
      />
      {trailing && <span className="absolute right-0 top-0">{trailing}</span>}
    </Field>
  );
}

export function Select({
  label,
  error,
  hint,
  optional,
  icon,
  hideLabel,
  className,
  id,
  name,
  children,
  ...props
}: ComponentProps<"select"> & FieldMeta) {
  const key = id ?? name ?? label;
  return (
    <Field {...{ label, error, hint, optional, icon, hideLabel, className }} id={key} required={props.required}>
      <select
        {...props}
        id={key}
        name={name}
        aria-invalid={!!error}
        aria-describedby={describe(key, error, hint)}
        className={cn(control, "appearance-none pl-3.5 pr-10", icon && "pl-11")}
      >
        {children}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2" />
    </Field>
  );
}

export function Textarea({ label, error, hint, optional, className, id, name, ...props }: ComponentProps<"textarea"> & FieldMeta) {
  const key = id ?? name ?? label;
  return (
    <Field {...{ label, error, hint, optional, className }} id={key} required={props.required}>
      <textarea
        {...props}
        id={key}
        name={name}
        aria-invalid={!!error}
        aria-describedby={describe(key, error, hint)}
        className={cn(control, "px-3.5 py-2.5")}
      />
    </Field>
  );
}

export function Checkbox({
  children,
  error,
  className,
  id,
  name,
  ...props
}: ComponentProps<"input"> & { children: ReactNode; error?: string }) {
  const key = id ?? name;
  return (
    <div className={className}>
      <label className="flex min-h-6 cursor-pointer items-start gap-3 text-sm">
        <input
          {...props}
          id={key}
          name={name}
          type="checkbox"
          aria-invalid={!!error}
          aria-describedby={error ? `${key}-error` : undefined}
          className="mt-0.5 size-4.5 shrink-0 accent-navy"
        />
        <span>{children}</span>
      </label>
      <FieldError id={`${key}-error`} message={error} />
    </div>
  );
}
