"use client";

import { Overlay, Spinner, buttonClass, cn } from "@avenue/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, Pencil, Plus, Trash2 } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useForm, type DefaultValues, type FieldValues, type UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import { demoSaveProfile } from "@/lib/mock-services/candidate";

const Notify = createContext<(message: string) => void>(() => {});
export const useNotify = () => useContext(Notify);

/** Confirmation messages for everything saved or removed. */
export function NotifyProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<{ text: string; id: number } | null>(null);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <Notify.Provider value={(text) => setMessage({ text, id: Date.now() })}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex justify-center px-4">
        {message && (
          <p key={message.id} className="step-enter flex items-center gap-3 rounded-lg bg-navy px-5 py-3 text-sm text-white shadow-raised">
            <CircleCheck aria-hidden="true" className="size-4.5 shrink-0" />
            {message.text} <span className="text-white/75">Demonstration only.</span>
          </p>
        )}
      </div>
    </Notify.Provider>
  );
}

type FormDialogProps<T extends FieldValues> = {
  title: string;
  description?: string;
  schema: z.ZodType<T, T>;
  values: T;
  done: string;
  submit?: string;
  onSave: (values: T) => void;
  onClose: () => void;
  children: (form: UseFormReturn<T>) => ReactNode;
};

/** An edit dialog. Mount it only while editing so it always starts from the current values. */
export function FormDialog<T extends FieldValues>({ title, description, schema, values, done, submit = "Save", onSave, onClose, children }: FormDialogProps<T>) {
  const notify = useNotify();
  const form = useForm<T, unknown, T>({ resolver: zodResolver(schema), defaultValues: values as DefaultValues<T> });
  const { isSubmitting } = form.formState;

  return (
    <Overlay open onOpenChange={(open) => !open && onClose()} title={title} description={description}>
      <form
        method="post"
        noValidate
        onSubmit={form.handleSubmit(async (next) => {
          await demoSaveProfile();
          onSave(next);
          notify(done);
          onClose();
        })}
        className="space-y-4"
      >
        {children(form as UseFormReturn<T>)}
        <div className="flex flex-col-reverse gap-3 border-t border-line pt-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={buttonClass({ variant: "outline" })}>
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className={buttonClass()}>
            {isSubmitting ? <Spinner label="Saving" /> : submit}
          </button>
        </div>
      </form>
    </Overlay>
  );
}

export function ConfirmDialog({ what, done, onConfirm, onClose }: { what: string; done: string; onConfirm: () => void; onClose: () => void }) {
  const notify = useNotify();
  return (
    <Overlay open onOpenChange={(open) => !open && onClose()} title="Remove this item?" description={`${what} will be removed from your profile.`}>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={buttonClass({ variant: "outline" })}>
          Keep it
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            notify(done);
            onClose();
          }}
          className={buttonClass()}
        >
          Remove
        </button>
      </div>
    </Overlay>
  );
}

export function Card({ title, action, children, className }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-line bg-white p-5 shadow-soft sm:p-6", className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-normal">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EditButton({ label, text = "Edit", onClick }: { label: string; text?: "Edit" | "Add"; onClick: () => void }) {
  const Icon = text === "Add" ? Plus : Pencil;
  return (
    <button type="button" onClick={onClick} aria-label={label} className={buttonClass({ variant: "ghost", size: "sm", className: "-my-1" })}>
      <Icon aria-hidden="true" className="size-4" /> {text}
    </button>
  );
}

export function ItemActions({ name, onEdit, onRemove }: { name: string; onEdit: () => void; onRemove: () => void }) {
  const button = buttonClass({ variant: "ghost", size: "icon" });
  return (
    <div className="flex shrink-0">
      <button type="button" onClick={onEdit} aria-label={`Edit ${name}`} className={button}>
        <Pencil aria-hidden="true" className="size-4" />
      </button>
      <button type="button" onClick={onRemove} aria-label={`Remove ${name}`} className={button}>
        <Trash2 aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
