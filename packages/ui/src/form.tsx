import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { Field, FieldError, control, describe, type FieldMeta } from "./field";

export { FieldError };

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
