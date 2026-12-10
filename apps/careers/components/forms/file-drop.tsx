"use client";

import { FieldError, Spinner, buttonClass, cn } from "@avenue/ui";
import { CircleCheck, CloudUpload, FileText, Trash2 } from "lucide-react";
import { useState, type DragEvent } from "react";
import { formatSize } from "@/lib/format";
import { demoUpload } from "@/lib/mock-services/candidate";
import type { FileMeta } from "@/lib/mock-data/types";
import { fileError } from "@/lib/validation/application";

type Props = {
  id: string;
  label: string;
  files: FileMeta[];
  onChange: (files: FileMeta[]) => void;
  multiple?: boolean;
  error?: string;
};

/** Simulated upload: only the file name and size are read, never the contents. */
export function FileDrop({ id, label, files, onChange, multiple = false, error }: Props) {
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [rejected, setRejected] = useState("");

  const add = async (list: FileList | null) => {
    const picked = Array.from(list ?? []).slice(0, multiple ? 5 : 1);
    if (!picked.length) return;
    const problem = picked.map(fileError).find(Boolean);
    setRejected(problem ?? "");
    if (problem) return;
    setBusy(true);
    await demoUpload();
    const added = picked.map(({ name, size }) => ({ name, size }));
    onChange(multiple ? [...files.filter((f) => !added.some((a) => a.name === f.name)), ...added] : added);
    setBusy(false);
  };

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    void add(event.dataTransfer.files);
  };

  const message = rejected || error;

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        className={cn("rounded-lg border border-dashed p-5 text-center", over ? "border-blue bg-ice-soft" : message ? "border-danger" : "border-line-strong")}
      >
        {busy ? <Spinner label="Adding file" /> : <CloudUpload aria-hidden="true" className="mx-auto size-8 text-blue" />}
        <p className="mt-1 text-sm font-semibold">{label}</p>
        <p className="text-xs text-muted">PDF or DOCX, up to 10 MB. Drag and drop, or</p>
        <label className={buttonClass({ variant: "outline", size: "sm", className: "mt-2 cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue" })}>
          Browse files
          <input
            id={id}
            type="file"
            accept=".pdf,.docx"
            multiple={multiple}
            aria-label={label}
            aria-invalid={!!message}
            aria-describedby={message ? `${id}-error` : undefined}
            className="sr-only"
            onChange={(e) => {
              void add(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      <FieldError id={`${id}-error`} message={message} />
      <ul aria-live="polite" className="mt-2 space-y-1">
        {files.map((file) => (
          <li key={file.name} className="flex items-center gap-3 rounded-md border border-line bg-white px-3 text-sm">
            <FileText aria-hidden="true" className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{file.name}</span>
            <span className="text-muted">{formatSize(file.size)}</span>
            <span className="inline-flex items-center gap-1 text-success">
              <CircleCheck aria-hidden="true" className="size-4" /> Added
            </span>
            <button type="button" aria-label={`Remove ${file.name}`} onClick={() => onChange(files.filter((f) => f !== file))} className="inline-flex size-10 items-center justify-center">
              <Trash2 aria-hidden="true" className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
