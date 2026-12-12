"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./cn";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** "drawer" slides in from the right; "modal" is centred. */
  variant?: "modal" | "drawer";
  className?: string;
};

export function Overlay({ open, onOpenChange, title, description, children, variant = "modal", className }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 animate-fade bg-navy-deep/40" />
        <Dialog.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed z-50 overflow-y-auto bg-white p-6 shadow-raised",
            variant === "drawer"
              ? "inset-y-0 right-0 w-[min(22rem,100%)] animate-drawer"
              : "left-1/2 top-1/2 max-h-[90dvh] w-[min(28rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 animate-fade rounded-lg",
            className,
          )}
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <Dialog.Title className="text-2xl font-light">{title}</Dialog.Title>
            <Dialog.Close className="-mr-2 -mt-2 inline-flex size-11 items-center justify-center rounded-md hover:bg-ice-soft">
              <X aria-hidden="true" className="size-5" />
              <span className="sr-only">Close</span>
            </Dialog.Close>
          </div>
          {description && <Dialog.Description className="mb-4 text-sm text-muted">{description}</Dialog.Description>}
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
