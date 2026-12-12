"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { Alert, Select, buttonClass } from "@avenue/ui";
import { Stepper, downloadText, toCsv } from "@/components/ui/controls";
import { PageHeader, Panel } from "@/components/ui/page";
import { TODAY, addDays } from "@/lib/mock-data/seed";
import type { Candidate } from "@/lib/mock-data/types";
import { addCandidates, newId, nextCandidateRef } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

// A fixed, fictional sheet stands in for whatever file is chosen: the file itself is never opened.
const headers = ["Name", "Surname", "E-mail", "Cell", "City", "Job title"];
const rows = [
  ["Lwazi", "Dube", "lwazi.dube@example.com", "+27 82 000 2101", "Durban", "Data Analyst"],
  ["Anika", "Botha", "anika.botha@example.com", "+27 72 000 2102", "Cape Town", "HR Officer"],
  ["Sibongile", "Mkhize", "sibongile.mkhize@example.com", "+27 83 000 2103", "Pretoria", "Supply Planner"],
  ["Tariq", "Ismail", "tariq.ismail@example.com", "+27 71 000 2104", "Johannesburg", "Software Developer"],
  ["Palesa", "Nkosi", "", "+27 82 000 2105", "Sandton", "Business Analyst"],
  ["Werner", "Kruger", "werner.kruger@example.com", "12345", "Gqeberha", "Operations Lead"],
];
const fields = [
  { id: "firstName", label: "First name", required: true },
  { id: "lastName", label: "Last name", required: true },
  { id: "email", label: "Email address", required: true },
  { id: "phone", label: "Phone number", required: false },
  { id: "location", label: "Location", required: false },
  { id: "currentRole", label: "Current role", required: false },
] as const;
type FieldId = (typeof fields)[number]["id"];

const steps = ["Upload file", "Map columns", "Validate data", "Import"];

export function ImportCandidates() {
  const { db, run } = useStore();
  const [step, setStep] = useState(0);
  const [file, setFile] = useState("");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [mapping, setMapping] = useState<string[]>(fields.map((f) => f.id));
  const [imported, setImported] = useState(0);

  useEffect(() => {
    if (progress === null) return;
    const done = progress >= 100;
    const timer = setTimeout(
      () => {
        if (done) {
          setProgress(null);
          setStep(1);
        } else setProgress(progress + 20);
      },
      done ? 250 : 120,
    );
    return () => clearTimeout(timer);
  }, [progress]);

  const choose = (name: string, size: number) => {
    if (!/\.(csv|xlsx|xls)$/i.test(name)) return setError("Choose a CSV or Excel file (.csv, .xlsx or .xls).");
    if (size > 10 * 1024 * 1024) return setError("The file is larger than 10 MB.");
    setError("");
    setFile(name);
    setProgress(0);
  };

  const value = (row: string[], field: FieldId) => row[mapping.indexOf(field)] ?? "";
  const missing = fields.filter((f) => f.required && !mapping.includes(f.id));
  const checked = rows.map((row, i) => {
    const email = value(row, "email").trim().toLowerCase();
    const phone = value(row, "phone");
    const problem = !value(row, "firstName") || !value(row, "lastName") ? "Missing name" : !email ? "Missing email address" : db.candidates.some((c) => c.email.toLowerCase() === email) ? "Already in the directory" : phone && phone.replace(/\D/g, "").length < 9 ? "Invalid phone number" : "";
    return { row, line: i + 2, problem };
  });
  const ready = checked.filter((r) => !r.problem);

  const importRows = () => {
    const list: Candidate[] = ready.map(({ row }, i) => ({
      id: newId("c"),
      ref: nextCandidateRef(db, i),
      firstName: value(row, "firstName"),
      lastName: value(row, "lastName"),
      email: value(row, "email"),
      phone: value(row, "phone"),
      location: value(row, "location"),
      currentRole: value(row, "currentRole"),
      employer: "",
      experienceYears: 0,
      qualification: "Not captured",
      source: "Other",
      addedAt: TODAY,
      lastActivity: TODAY,
      summary: "",
      skills: [],
      employment: [],
      education: [],
      certifications: [],
      documents: [],
      availability: "Not stated",
      salaryExpectation: 0,
      inTalentPool: false,
      segment: "",
      consent: { status: "Granted", expires: addDays(TODAY, 365) },
      archived: false,
      activity: [{ at: TODAY, text: `Imported from ${file}`, by: "Import" }],
    }));
    run((s, actor) => addCandidates(s, actor, list), `${list.length} candidates imported.`);
    setImported(list.length);
    setStep(3);
  };

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Candidates", href: "/candidates" }, { label: "Import Candidates" }]}
        title="Import Candidates"
        description="Bring candidate records into AVENUE Talent from a CSV or spreadsheet file."
      />
      <Stepper steps={steps} current={step} />
      <Alert className="mb-4">This is a simulation. Your file is not opened or uploaded; a fictional sample sheet is shown in its place.</Alert>

      {step === 0 && (
        <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
          <Panel title="Upload candidate file">
            <label
              htmlFor="import-file"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const dropped = event.dataTransfer.files[0];
                if (dropped) choose(dropped.name, dropped.size);
              }}
              className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-line-strong bg-ice-soft/50 px-6 py-10 text-center text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-blue"
            >
              <Upload aria-hidden="true" className="size-8 text-blue" />
              <span className="font-semibold">Drag a file here, or click to browse</span>
              <span className="text-xs text-muted">CSV, XLSX or XLS, up to 10 MB</span>
              <input id="import-file" type="file" accept=".csv,.xlsx,.xls" className="sr-only" onChange={(event) => event.target.files?.[0] && choose(event.target.files[0].name, event.target.files[0].size)} />
            </label>
            {error && (
              <Alert tone="danger" className="mt-3">
                {error}
              </Alert>
            )}
            {progress !== null && (
              <div className="mt-3 text-sm">
                <p>Reading {file}…</p>
                <progress value={progress} max={100} aria-label="Upload progress" className="mt-1 h-2 w-full accent-navy" />
              </div>
            )}
          </Panel>
          <Panel title="Use a template">
            <p className="text-sm text-muted">The template has the column headings the import understands.</p>
            <button type="button" className={buttonClass({ variant: "outline", className: "mt-3 w-full" })} onClick={() => downloadText("candidate-import-template.csv", toCsv([fields.map((f) => f.label)]))}>
              <Download aria-hidden="true" className="size-4" /> Download template
            </button>
          </Panel>
        </div>
      )}

      {step === 1 && (
        <Panel title={`Map columns from ${file}`}>
          <div role="region" aria-label="Column mapping" tabIndex={0} className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-navy">
                  <th className="py-2 pr-3">Your column</th>
                  <th className="py-2 pr-3">Preview</th>
                  <th className="py-2">AVENUE field</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {headers.map((header, i) => (
                  <tr key={header}>
                    <th scope="row" className="py-2 pr-3 font-medium">
                      {header}
                    </th>
                    <td className="max-w-60 truncate py-2 pr-3 text-muted">{rows.slice(0, 2).map((r) => r[i]).join(", ")}</td>
                    <td className="py-2">
                      <Select label={`Field for ${header}`} hideLabel className="w-52" value={mapping[i]} onChange={(event) => setMapping((m) => m.map((x, n) => (n === i ? event.target.value : x === event.target.value ? "" : x)))}>
                        <option value="">Do not import</option>
                        {fields.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label}
                          </option>
                        ))}
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {missing.length > 0 && (
            <Alert tone="danger" className="mt-3">
              Map these required fields: {missing.map((f) => f.label).join(", ")}.
            </Alert>
          )}
          <div className="mt-4 flex justify-between gap-2">
            <button type="button" className={buttonClass({ variant: "outline" })} onClick={() => setStep(0)}>
              Back
            </button>
            <button type="button" className={buttonClass()} disabled={missing.length > 0} onClick={() => setStep(2)}>
              Validate data
            </button>
          </div>
        </Panel>
      )}

      {step === 2 && (
        <Panel title="Validation preview">
          <p className="mb-3 text-sm">
            <strong>{rows.length}</strong> records, <strong>{ready.length}</strong> ready to import, <strong>{rows.length - ready.length}</strong> with problems. Rows with problems are skipped.
          </p>
          <div role="region" aria-label="Validation results" tabIndex={0} className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-navy">
                  <th className="py-2 pr-3">Row</th>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">Phone</th>
                  <th className="py-2">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {checked.map(({ row, line, problem }) => (
                  <tr key={line} className={problem ? "bg-danger-soft/50" : ""}>
                    <td className="py-2 pr-3">{line}</td>
                    <td className="py-2 pr-3">
                      {value(row, "firstName")} {value(row, "lastName")}
                    </td>
                    <td className="py-2 pr-3">{value(row, "email") || "Missing"}</td>
                    <td className="whitespace-nowrap py-2 pr-3">{value(row, "phone")}</td>
                    <td className="py-2">{problem ? <span className="font-semibold text-danger">{problem}</span> : <span className="font-semibold text-success">Ready</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex justify-between gap-2">
            <button type="button" className={buttonClass({ variant: "outline" })} onClick={() => setStep(1)}>
              Back
            </button>
            <button type="button" className={buttonClass()} disabled={!ready.length} onClick={importRows}>
              Import candidates ({ready.length})
            </button>
          </div>
        </Panel>
      )}

      {step === 3 && (
        <Panel title="Import summary">
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <FileSpreadsheet aria-hidden="true" className="size-10 text-blue" />
            <p className="text-lg font-semibold text-navy">{imported} candidates added</p>
            <p className="text-sm text-muted">{rows.length - imported} rows were skipped because of problems in the data.</p>
            <div className="flex gap-2">
              <button
                type="button"
                className={buttonClass({ variant: "outline" })}
                onClick={() => {
                  setFile("");
                  setStep(0);
                }}
              >
                Import another file
              </button>
              <Link href="/candidates" className={buttonClass()}>
                View candidates
              </Link>
            </div>
          </div>
        </Panel>
      )}
    </>
  );
}
