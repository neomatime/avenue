"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CheckCircle2, FilePen, FileText, Plus, Send, Timer } from "lucide-react";
import { Alert, DatePicker, Input, Select, Textarea, buttonClass } from "@avenue/ui";
import { ActionMenu, useConfirm } from "@/components/ui/controls";
import { DataTable } from "@/components/ui/data-table";
import { Facts, Kpis, NotFound, PageHeader, Panel, Person, Status, Timeline } from "@/components/ui/page";
import { formatDate, formatMoney } from "@/lib/format";
import { TODAY, addDays, employmentTypes } from "@/lib/mock-data/seed";
import type { Offer } from "@/lib/mock-data/types";
import { advanceOffer, candidateOf, closedStages, fullName, newId, offerActions, roleOf, saveOffer, type OfferAction } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";
import { list } from "@/lib/validation/schemas";

const offerStatuses = ["Draft", "Pending Approval", "Approved", "Issued", "Accepted", "Declined"];
const actionLabels: Record<OfferAction, string> = {
  submit: "Send for approval",
  approve: "Approve",
  return: "Return for changes",
  issue: "Issue offer",
  accept: "Record acceptance",
  decline: "Record decline",
};

export function OfferRegister() {
  const { db } = useStore();
  const nameOf = (offer: Offer) => fullName(candidateOf(db, db.applications.find((a) => a.id === offer.applicationId)!));
  const count = (status: string) => db.offers.filter((o) => o.status === status).length;
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Offers" }]}
        title="Offers"
        description="Prepare, approve and track offers of employment."
        actions={
          <Link href="/offers/create" className={buttonClass()}>
            <Plus aria-hidden="true" className="size-4" /> Create Offer
          </Link>
        }
      />
      <Kpis
        items={[
          { icon: FilePen, value: count("Draft"), label: "Drafts" },
          { icon: Timer, value: count("Pending Approval"), label: "Pending approval" },
          { icon: Send, value: count("Issued"), label: "Issued" },
          { icon: CheckCircle2, value: count("Accepted"), label: "Accepted" },
          { icon: FileText, value: count("Declined"), label: "Declined" },
        ]}
      />
      <DataTable
        label="Offers"
        noun="offers"
        rows={db.offers}
        getId={(o) => o.id}
        searchText={(o) => `${nameOf(o)}|${o.position}|${o.ref}`}
        searchPlaceholder="Search by candidate, position or reference…"
        filters={[{ id: "status", label: "Statuses", options: offerStatuses, match: (o, v) => o.status === v }]}
        initialSort={{ id: "created", down: true }}
        columns={[
          { id: "candidate", header: "Candidate", sort: nameOf, cell: (o) => <Person name={nameOf(o)} detail={o.ref} href={`/offers/${o.id}`} /> },
          { id: "position", header: "Position", sort: (o) => o.position, cell: (o) => <span className="block">{o.position}<span className="block text-xs text-muted">{o.department}</span></span> },
          { id: "salary", header: "Salary a year", sort: (o) => o.salary, cell: (o) => <span className="whitespace-nowrap">{formatMoney(o.salary)}</span> },
          { id: "created", header: "Created", sort: (o) => o.createdAt, cell: (o) => <span className="whitespace-nowrap">{formatDate(o.createdAt)}</span> },
          { id: "start", header: "Start date", sort: (o) => o.startDate, cell: (o) => <span className="whitespace-nowrap">{formatDate(o.startDate)}</span> },
          { id: "status", header: "Status", sort: (o) => o.status, cell: (o) => <Status value={o.status} /> },
          {
            id: "actions",
            header: "Actions",
            cell: (o) => (
              <ActionMenu
                label={`Actions for offer ${o.ref}`}
                actions={[{ label: "View offer", href: `/offers/${o.id}` }, ...(o.status === "Draft" ? [{ label: "Edit", href: `/offers/create?edit=${o.id}` }] : []), { label: "View application", href: `/applications/${o.applicationId}` }]}
              />
            ),
          },
        ]}
      />
    </>
  );
}

export function CreateOffer() {
  const params = useSearchParams();
  const { db } = useStore();
  const existing = db.offers.find((o) => o.id === params.get("edit") && o.status === "Draft");
  return <OfferForm key={existing?.id ?? "new"} existing={existing} preset={params.get("application") ?? ""} />;
}

function OfferForm({ existing, preset }: { existing?: Offer; preset: string }) {
  const { db, run, user } = useStore();
  const router = useRouter();
  const eligible = db.applications.filter((a) => a.id === existing?.applicationId || (!closedStages.includes(a.stage) && !db.offers.some((o) => o.applicationId === a.id)));
  const defaults = (applicationId: string) => {
    const application = db.applications.find((a) => a.id === applicationId);
    const role = application && roleOf(db, application);
    return {
      position: role?.title ?? "",
      department: role?.department ?? "",
      employmentType: role?.employmentType ?? "Full-time",
      salary: role ? String(Math.round((role.salaryMin + role.salaryMax) / 2000) * 1000) : "",
      benefits: role?.benefits.join(", ") ?? "",
    };
  };
  const [applicationId, setApplicationId] = useState(existing?.applicationId ?? (eligible.some((a) => a.id === preset) ? preset : ""));
  const [values, setValues] = useState(() => (existing ? { position: existing.position, department: existing.department, employmentType: existing.employmentType, salary: String(existing.salary), benefits: existing.benefits.join(", ") } : defaults(applicationId)));
  const [startDate, setStartDate] = useState(existing?.startDate ?? "");
  const [expiry, setExpiry] = useState(existing?.expiry ?? "");
  const [conditions, setConditions] = useState(existing?.conditions ?? "Subject to reference checks and verification of qualifications.");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (key: keyof typeof values) => (event: { target: { value: string } }) => setValues((v) => ({ ...v, [key]: event.target.value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found: Record<string, string> = {};
    if (!applicationId) found.application = "Choose a candidate.";
    if (!values.position.trim()) found.position = "Enter the position.";
    if (!(Number(values.salary) > 0)) found.salary = "Enter the salary.";
    if (!startDate) found.startDate = "Choose a start date.";
    if (!expiry) found.expiry = "Choose when the offer expires.";
    else if (startDate && expiry > startDate) found.expiry = "The offer should expire before the start date.";
    setErrors(found);
    if (Object.keys(found).length) return;
    const offer: Offer = {
      id: existing?.id ?? newId("f"),
      ref: existing?.ref ?? `OFF-2026-${String(db.offers.length + 1).padStart(3, "0")}`,
      applicationId,
      position: values.position.trim(),
      department: values.department,
      employmentType: values.employmentType,
      salary: Number(values.salary),
      startDate,
      expiry,
      benefits: list(values.benefits),
      conditions,
      status: "Draft",
      createdAt: existing?.createdAt ?? TODAY,
      history: existing?.history ?? [{ at: TODAY, text: "Offer drafted", by: user.name }],
    };
    run((s, actor) => saveOffer(s, actor, offer), "Offer saved as a draft.");
    router.push(`/offers/${offer.id}`);
  };

  return (
    <>
      <PageHeader crumbs={[{ label: "Offers", href: "/offers" }, { label: existing ? "Edit" : "Create" }]} title={existing ? "Edit Offer" : "Create Offer"} description="Set out the terms. The offer is saved as a draft for approval." />
      <form noValidate onSubmit={submit} className="max-w-4xl space-y-4">
        <Panel title="Candidate and position">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Candidate and opportunity"
              required
              className="sm:col-span-2"
              disabled={!!existing}
              value={applicationId}
              error={errors.application}
              onChange={(e) => {
                setApplicationId(e.target.value);
                setValues(defaults(e.target.value));
              }}
            >
              <option value="">Choose a candidate</option>
              {eligible.map((a) => (
                <option key={a.id} value={a.id}>
                  {fullName(candidateOf(db, a))}: {roleOf(db, a).title}
                </option>
              ))}
            </Select>
            <Input label="Position" required value={values.position} onChange={set("position")} error={errors.position} />
            <Input label="Department" value={values.department} readOnly hint="Taken from the opportunity." />
            <Select label="Employment type" value={values.employmentType} onChange={set("employmentType")}>
              {employmentTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
            <Input label="Salary (ZAR a year)" type="number" required value={values.salary} onChange={set("salary")} error={errors.salary} />
          </div>
        </Panel>
        <Panel title="Terms">
          <div className="grid gap-4 sm:grid-cols-2">
            <DatePicker id="offer-start" label="Start date" required value={startDate} onChange={setStartDate} min={addDays(TODAY, 1)} max={addDays(TODAY, 365)} error={errors.startDate} />
            <DatePicker id="offer-expiry" label="Offer expiry date" required value={expiry} onChange={setExpiry} min={addDays(TODAY, 1)} max={addDays(TODAY, 90)} error={errors.expiry} />
            <Input label="Benefits" optional hint="Separate with commas." className="sm:col-span-2" value={values.benefits} onChange={set("benefits")} />
            <Textarea label="Conditions" rows={3} className="sm:col-span-2" value={conditions} onChange={(e) => setConditions(e.target.value)} />
          </div>
        </Panel>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => router.back()} className={buttonClass({ variant: "outline" })}>
            Cancel
          </button>
          <button type="submit" className={buttonClass()}>
            Save offer
          </button>
        </div>
      </form>
    </>
  );
}

export function OfferDetails() {
  const { db, run } = useStore();
  const { id } = useParams<{ id: string }>();
  const { ask, dialog } = useConfirm();
  const offer = db.offers.find((o) => o.id === id);
  if (!offer) return <NotFound what="Offer" href="/offers" back="All offers" />;
  const application = db.applications.find((a) => a.id === offer.applicationId)!;
  const name = fullName(candidateOf(db, application));
  const placement = db.placements.find((p) => p.offerId === offer.id);
  const actions = offerActions(offer.status, db.rules.offerApproval);

  const act = (action: OfferAction) => {
    const go = () => run((s, actor) => advanceOffer(s, actor, offer.id, action), `${actionLabels[action]}: done. Nothing is sent to the candidate in this demonstration.`);
    if (action === "approve" || action === "return" || action === "submit") return go();
    ask({ title: `${actionLabels[action]}?`, body: action === "issue" ? `This marks the offer to ${name} as issued. No message is sent.` : `This records the candidate’s decision for ${offer.ref}.`, action: actionLabels[action], onConfirm: go });
  };

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Offers", href: "/offers" }, { label: offer.ref }]}
        title="Offer Details & Approval"
        description={`${offer.position} for ${name}`}
        actions={
          <>
            <Status value={offer.status} />
            {offer.status === "Draft" && (
              <Link href={`/offers/create?edit=${offer.id}`} className={buttonClass({ variant: "outline" })}>
                Edit
              </Link>
            )}
            {actions.map((action, i) => (
              <button key={action} type="button" onClick={() => act(action)} className={buttonClass({ variant: i === 0 ? "primary" : "outline" })}>
                {actionLabels[action]}
              </button>
            ))}
          </>
        }
      />
      {placement && (
        <Alert tone="success" className="mb-4">
          Accepted.{" "}
          <Link href={`/placements/${placement.id}`} className="font-semibold underline">
            Open the placement and onboarding checklist
          </Link>
        </Alert>
      )}
      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <Panel title="Offer information">
          <Facts
            items={[
              ["Reference", offer.ref],
              ["Candidate", <Link key="c" href={`/candidates/${application.candidateId}`} className="text-blue underline">{name}</Link>],
              ["Position", offer.position],
              ["Department", offer.department],
              ["Employment type", offer.employmentType],
              ["Salary a year", formatMoney(offer.salary)],
              ["Start date", formatDate(offer.startDate)],
              ["Offer expires", formatDate(offer.expiry)],
              ["Benefits", offer.benefits.join(", ") || "None listed"],
              ["Conditions", offer.conditions || "None"],
            ]}
          />
        </Panel>
        <Panel title="Approval history">
          <Timeline items={offer.history.map((h) => ({ ...h, at: formatDate(h.at) }))} />
        </Panel>
      </div>
      {dialog}
    </>
  );
}
