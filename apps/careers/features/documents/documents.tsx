"use client";

import { Alert, EmptyState, Input, Select, buttonClass } from "@avenue/ui";
import { FileText, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { FileDrop } from "@/components/forms/file-drop";
import { ConfirmDialog, FormDialog, NotifyProvider, useNotify } from "@/features/candidate-profile/ui";
import { useDemo, type DemoDocument } from "@/features/demo-state";
import { formatDate, formatSize } from "@/lib/format";
import { DEMO_TODAY } from "@/lib/mock-data/opportunities";
import type { FileMeta } from "@/lib/mock-data/types";
import { documentSchema } from "@/lib/validation/profile";

function List() {
  const { documents, setDocuments } = useDemo();
  const notify = useNotify();
  const [editing, setEditing] = useState<DemoDocument | null>(null);
  const [removing, setRemoving] = useState<DemoDocument | null>(null);
  const hasCv = documents.some((d) => d.kind === "CV");

  const add = (files: FileMeta[], kind: DemoDocument["kind"]) => {
    const fresh = files.filter((f) => !documents.some((d) => d.name === f.name));
    if (!fresh.length) return notify("A file with that name is already listed.");
    setDocuments((current) => [...current, ...fresh.map((f) => ({ ...f, id: crypto.randomUUID(), kind, addedAt: DEMO_TODAY }))]);
    notify(kind === "CV" ? "CV added." : "Document added.");
  };

  return (
    <div className="space-y-4">
      <Alert>Uploads are simulated. Only the file name and size are shown; the file is not read, stored or sent.</Alert>
      {!hasCv && <FileDrop id="new-cv" label="Add your CV" files={[]} onChange={(files) => add(files, "CV")} />}
      <FileDrop id="new-document" label="Add a supporting document" multiple files={[]} onChange={(files) => add(files, "Supporting document")} />
      {documents.length === 0 ? (
        <EmptyState icon={<FileText aria-hidden="true" />} title="No documents yet">
          Add your CV or supporting documents.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-white shadow-soft">
          {documents.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-4 px-5 py-3">
              <FileText aria-hidden="true" className="size-5 shrink-0 text-blue" />
              <div className="min-w-0 flex-1 basis-48">
                <p className="break-all text-sm font-semibold">{d.name}</p>
                <p className="text-sm text-muted">
                  {d.kind} · {formatSize(d.size)} · Added {formatDate(d.addedAt)}
                </p>
              </div>
              <div className="flex">
                <button type="button" onClick={() => setEditing(d)} className={buttonClass({ variant: "ghost", size: "sm" })} aria-label={`Edit ${d.name}`}>
                  <Pencil aria-hidden="true" className="size-4" /> Edit
                </button>
                <button type="button" onClick={() => setRemoving(d)} className={buttonClass({ variant: "ghost", size: "sm" })} aria-label={`Remove ${d.name}`}>
                  <Trash2 aria-hidden="true" className="size-4" /> Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <FormDialog
          title="Edit document"
          schema={documentSchema}
          values={{ name: editing.name, kind: editing.kind }}
          done="Document saved."
          onSave={(values) => setDocuments((current) => current.map((d) => (d.id === editing.id ? { ...d, ...values } : d)))}
          onClose={() => setEditing(null)}
        >
          {({ register, formState: { errors } }) => (
            <>
              <Input {...register("name")} label="File name" required error={errors.name?.message} />
              <Select {...register("kind")} label="Document type">
                <option>CV</option>
                <option>Supporting document</option>
              </Select>
            </>
          )}
        </FormDialog>
      )}
      {removing && <ConfirmDialog what={removing.name} done="Document removed." onConfirm={() => setDocuments((current) => current.filter((d) => d.id !== removing.id))} onClose={() => setRemoving(null)} />}
    </div>
  );
}

export function Documents() {
  return (
    <NotifyProvider>
      <List />
    </NotifyProvider>
  );
}
