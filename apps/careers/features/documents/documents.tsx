"use client";

import { Alert, EmptyState, buttonClass } from "@avenue/ui";
import { FileText, Trash2 } from "lucide-react";
import { FileDrop } from "@/components/forms/file-drop";
import { useDemo } from "@/features/demo-state";
import { formatDate, formatSize } from "@/lib/format";
import { DEMO_TODAY } from "@/lib/mock-data/opportunities";

export function Documents() {
  const { documents, setDocuments } = useDemo();

  return (
    <div className="space-y-5">
      <Alert>Uploads are simulated. Only the file name and size are shown; the file is not read, stored or sent.</Alert>
      <FileDrop
        id="new-document"
        label="Add a document"
        multiple
        files={[]}
        onChange={(files) =>
          setDocuments((current) => [
            ...current,
            ...files.filter((f) => !current.some((d) => d.name === f.name)).map((f) => ({ id: f.name, ...f, kind: "Supporting document", addedAt: DEMO_TODAY })),
          ])
        }
      />
      {documents.length === 0 ? (
        <EmptyState icon={<FileText aria-hidden="true" />} title="No documents yet">
          Add your CV or supporting documents.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {documents.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-4 px-5 py-3">
              <FileText aria-hidden="true" className="size-5 shrink-0 text-blue" />
              <div className="min-w-0 flex-1 basis-48">
                <p className="break-all text-sm font-semibold">{d.name}</p>
                <p className="text-sm text-muted">
                  {d.kind} · {formatSize(d.size)} · Added {formatDate(d.addedAt)}
                </p>
              </div>
              <button type="button" onClick={() => setDocuments((current) => current.filter((x) => x.id !== d.id))} className={buttonClass({ variant: "ghost", size: "sm" })} aria-label={`Remove ${d.name}`}>
                <Trash2 aria-hidden="true" className="size-4" /> Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
