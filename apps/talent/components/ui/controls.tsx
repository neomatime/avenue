"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";
import Link from "next/link";
import { Ellipsis, type LucideIcon } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Overlay, buttonClass, cn } from "@avenue/ui";

export type Action = { label: string; icon?: LucideIcon; onSelect?: () => void; href?: string; danger?: boolean };

/** "More actions" menu. */
export function ActionMenu({ label, actions, trigger }: { label: string; actions: Action[]; trigger?: ReactNode }) {
  if (!actions.length) return null;
  const item = "flex min-h-10 cursor-pointer select-none items-center gap-2.5 rounded-md px-3 text-sm outline-none data-[highlighted]:bg-ice-soft";
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={label} className={trigger ? buttonClass({ variant: "outline" }) : "inline-flex size-9 items-center justify-center rounded-md border border-line bg-white hover:bg-ice-soft"}>
        {trigger ?? <Ellipsis aria-hidden="true" className="size-4" />}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={6} collisionPadding={8} className="z-50 min-w-52 animate-menu rounded-lg border border-line bg-white p-1 text-ink shadow-raised">
          {actions.map(({ label: text, icon: Icon, onSelect, href, danger }) => {
            const inner = (
              <>
                {Icon && <Icon aria-hidden="true" className="size-4" />}
                {text}
              </>
            );
            return href ? (
              <Menu.Item key={text} asChild className={item}>
                <Link href={href}>{inner}</Link>
              </Menu.Item>
            ) : (
              <Menu.Item key={text} onSelect={onSelect} className={cn(item, danger && "text-danger")}>
                {inner}
              </Menu.Item>
            );
          })}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

export type Confirmation = { title: string; body: string; action: string; danger?: boolean; onConfirm: () => void };

export function ConfirmDialog({ confirm, onClose }: { confirm: Confirmation | null; onClose: () => void }) {
  return (
    <Overlay open={!!confirm} onOpenChange={(open) => !open && onClose()} title={confirm?.title ?? ""} description={confirm?.body}>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className={buttonClass({ variant: "outline" })}>
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            confirm?.onConfirm();
            onClose();
          }}
          className={buttonClass({ className: confirm?.danger ? "bg-danger hover:bg-danger" : "" })}
        >
          {confirm?.action}
        </button>
      </div>
    </Overlay>
  );
}

/** A confirmation dialog held by the page that asks for it. */
export function useConfirm() {
  const [confirm, setConfirm] = useState<Confirmation | null>(null);
  return { ask: setConfirm, dialog: <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} /> };
}

export function FormDialog({ open, onClose, title, description, submit, onSubmit, children, wide }: { open: boolean; onClose: () => void; title: string; description?: string; submit: string; onSubmit: (data: FormData) => boolean | void; children: ReactNode; wide?: boolean }) {
  return (
    <Overlay open={open} onOpenChange={(next) => !next && onClose()} title={title} description={description} className={wide ? "w-[min(42rem,calc(100%-2rem))]" : undefined}>
      <form
        noValidate
        className="space-y-4"
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          // Returning false keeps the dialog open so errors can be shown.
          if (onSubmit(new FormData(event.currentTarget)) !== false) onClose();
        }}
      >
        {children}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className={buttonClass({ variant: "outline" })}>
            Cancel
          </button>
          <button type="submit" className={buttonClass()}>
            {submit}
          </button>
        </div>
      </form>
    </Overlay>
  );
}

export function Switch({ label, checked, onChange, hint, hideLabel }: { label: string; checked: boolean; onChange: (checked: boolean) => void; hint?: string; hideLabel?: boolean }) {
  return (
    <span className="flex items-center justify-between gap-3">
      <span className={hideLabel ? "sr-only" : "text-sm"}>
        <span className="block font-medium">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200", checked ? "bg-blue" : "bg-line-strong")}>
        <span aria-hidden="true" className={cn("absolute left-0.5 top-0.5 size-5 rounded-full bg-white transition-transform duration-200", checked && "translate-x-5")} />
      </button>
    </span>
  );
}

/** A rating from 1 to 5 as radio buttons. */
export function Rating({ label, value, onChange, disabled }: { label: string; value: number; onChange: (value: number) => void; disabled?: boolean }) {
  return (
    <fieldset disabled={disabled} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden="true" className="text-sm font-medium">
        {label}
      </span>
      <span className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={cn("flex size-9 cursor-pointer items-center justify-center rounded-md border text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-blue", value === n ? "border-navy bg-navy text-white" : "border-line bg-white hover:bg-ice-soft", disabled && "cursor-default")}>
            <input type="radio" className="sr-only" name={label} value={n} checked={value === n} onChange={() => onChange(n)} aria-label={`${n} out of 5`} />
            {n}
          </label>
        ))}
      </span>
    </fieldset>
  );
}

export function Stepper({ steps, current, onSelect }: { steps: string[]; current: number; onSelect?: (step: number) => void }) {
  return (
    <ol className="mb-4 flex gap-2 overflow-x-auto rounded-lg border border-line bg-white p-2">
      {steps.map((step, i) => {
        // Without onSelect the steps only show progress, so they are not buttons.
        const Tag = onSelect ? "button" : "span";
        return (
          <li key={step} className="flex-1">
            <Tag type={onSelect ? "button" : undefined} aria-current={i === current ? "step" : undefined} onClick={onSelect && (() => onSelect(i))} className={cn("flex min-h-10 w-full items-center gap-2 whitespace-nowrap rounded-md px-3 text-sm", i === current ? "bg-ice font-semibold text-navy" : cn("text-muted", onSelect && "hover:bg-ice-soft"))}>
              <span aria-hidden="true" className={cn("flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold", i <= current ? "bg-navy text-white" : "border border-line-strong")}>
                {i < current ? "✓" : i + 1}
              </span>
              {step}
            </Tag>
          </li>
        );
      })}
    </ol>
  );
}

/** Offers a text file built in the browser, for simulated exports. */
export function downloadText(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const cell = (value: unknown) => {
  const text = String(value ?? "");
  // Spreadsheet programs run cells that start with these characters as formulas.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

export const toCsv = (rows: unknown[][]) => rows.map((row) => row.map(cell).join(",")).join("\r\n");
