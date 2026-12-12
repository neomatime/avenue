"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert, Checkbox, DateTimePicker, FieldError, Input, Select, Textarea, buttonClass } from "@avenue/ui";
import { PageHeader, Panel, Person } from "@/components/ui/page";
import { formatDate } from "@/lib/format";
import { TODAY, addDays } from "@/lib/mock-data/seed";
import type { Interview, InterviewFormat } from "@/lib/mock-data/types";
import { candidateOf, closedStages, fullName, log, moveApplication, newId, roleOf, upsert } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";

// 08:00 to 17:00 in half-hour steps.
const times = Array.from({ length: 19 }, (_, i) => `${String(8 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
const lengths = [30, 45, 60, 90];
const types = ["Screening call", "First interview", "Technical interview", "Panel interview", "Final interview"];
const weekend = (iso: string) => [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const clock = (total: number) => `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;

export function ScheduleInterview() {
  const params = useSearchParams();
  const { db } = useStore();
  const existing = db.interviews.find((i) => i.id === params.get("reschedule"));
  return <ScheduleForm key={existing?.id ?? params.get("application") ?? "new"} existing={existing} preset={params.get("application") ?? ""} />;
}

function ScheduleForm({ existing, preset }: { existing?: Interview; preset: string }) {
  const { db, run } = useStore();
  const router = useRouter();
  const [applicationId, setApplicationId] = useState(existing?.applicationId ?? preset);
  const [type, setType] = useState(existing?.type ?? "First interview");
  const [date, setDate] = useState(existing?.date ?? "");
  const [time, setTime] = useState(existing?.start ?? "");
  const [length, setLength] = useState(existing ? minutes(existing.end) - minutes(existing.start) : 60);
  const [panel, setPanel] = useState<string[]>(existing?.panelIds ?? []);
  const [format, setFormat] = useState<InterviewFormat>(existing?.format ?? "Online video");
  const [location, setLocation] = useState(existing?.location ?? "");
  const [instructions, setInstructions] = useState(existing?.instructions ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const open = db.applications.filter((a) => !closedStages.includes(a.stage) || a.id === applicationId);
  const application = db.applications.find((a) => a.id === applicationId);
  // A time is taken when a chosen panel member already has an interview then.
  const clash = (day: string, start: string) =>
    db.interviews.some((i) => i.id !== existing?.id && i.date === day && i.status !== "Cancelled" && i.panelIds.some((p) => panel.includes(p)) && minutes(start) < minutes(i.end) && minutes(start) + length > minutes(i.start));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found: Record<string, string> = {};
    if (!application) found.application = "Choose a candidate and opportunity.";
    if (!date || !time) found.date = "Choose a date and time.";
    else if (clash(date, time)) found.date = "A panel member is already booked then.";
    if (!panel.length) found.panel = "Choose at least one panel member.";
    if (format === "In person" && !location.trim()) found.location = "Enter the venue.";
    setErrors(found);
    if (Object.keys(found).length) return;

    const interview: Interview = {
      id: existing?.id ?? newId("i"),
      applicationId: application!.id,
      type,
      date,
      start: time,
      end: clock(minutes(time) + length),
      format,
      location: location.trim() || (format === "Phone" ? "The recruiter will call the candidate" : "Online meeting link (demonstration)"),
      instructions: instructions.trim(),
      panelIds: panel,
      status: "Scheduled",
      ratings: existing?.ratings ?? {},
      feedback: existing?.feedback ?? "",
      recommendation: existing?.recommendation ?? "",
    };
    run((s, actor) => {
      let next = { ...s, interviews: upsert(s.interviews, interview) };
      const current = next.applications.find((a) => a.id === interview.applicationId)!;
      if (["Submitted", "Screening", "Shortlisted"].includes(current.stage)) next = moveApplication(next, actor, current.id, "Interview");
      return log(next, actor, "Interviews", existing ? "Rescheduled interview" : "Scheduled interview", current.ref, `${type} on ${date} at ${time}`);
    }, existing ? "Interview rescheduled. No invitation is sent in this demonstration." : "Interview scheduled. No invitation is sent in this demonstration.");
    router.push(`/interviews/${interview.id}`);
  };

  return (
    <>
      <PageHeader crumbs={[{ label: "Interviews", href: "/interviews" }, { label: existing ? "Reschedule" : "Schedule" }]} title={existing ? "Reschedule Interview" : "Schedule Interview"} description="Arrange an interview, choose the panel and set the meeting details." />
      <form noValidate onSubmit={submit} className="grid gap-4 xl:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <Panel title="Interview details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Candidate and opportunity" required className="sm:col-span-2" value={applicationId} onChange={(e) => setApplicationId(e.target.value)} error={errors.application}>
                <option value="">Choose an application</option>
                {open.map((a) => (
                  <option key={a.id} value={a.id}>
                    {fullName(candidateOf(db, a))}: {roleOf(db, a).title}
                  </option>
                ))}
              </Select>
              <Select label="Interview type" value={type} onChange={(e) => setType(e.target.value)}>
                {types.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </Select>
              <Select label="Length" value={String(length)} onChange={(e) => setLength(Number(e.target.value))}>
                {lengths.map((n) => (
                  <option key={n} value={n}>
                    {n} minutes
                  </option>
                ))}
              </Select>
              <DateTimePicker
                id="interview-when"
                label="Date and time"
                required
                className="sm:col-span-2"
                date={date}
                time={time}
                onChange={(d, t) => {
                  setDate(d);
                  setTime(t);
                }}
                times={times}
                min={addDays(TODAY, 0)}
                max={addDays(TODAY, 180)}
                isUnavailable={weekend}
                isTimeUnavailable={clash}
                error={errors.date}
                hint="Weekends and times when a chosen panel member is booked are not offered."
              />
            </div>
          </Panel>
          <Panel title="Interview panel">
            <fieldset aria-describedby={errors.panel ? "panel-error" : undefined}>
              <legend className="sr-only">Panel members</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {db.users
                  .filter((u) => u.status === "Active")
                  .map((u) => (
                    <Checkbox key={u.id} name={`panel-${u.id}`} checked={panel.includes(u.id)} onChange={(e) => setPanel((p) => (e.target.checked ? [...p, u.id] : p.filter((x) => x !== u.id)))}>
                      <span className="block font-medium">{u.name}</span>
                      <span className="block text-xs text-muted">{u.title}</span>
                    </Checkbox>
                  ))}
              </div>
            </fieldset>
            <FieldError id="panel-error" message={errors.panel} />
          </Panel>
          <Panel title="Meeting details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Format" value={format} onChange={(e) => setFormat(e.target.value as InterviewFormat)}>
                {["Online video", "In person", "Phone"].map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </Select>
              <Input label={format === "In person" ? "Venue" : "Meeting link or number"} required={format === "In person"} optional={format !== "In person"} value={location} onChange={(e) => setLocation(e.target.value)} error={errors.location} />
              <Textarea label="Instructions for the candidate" optional rows={3} className="sm:col-span-2" value={instructions} onChange={(e) => setInstructions(e.target.value)} />
            </div>
          </Panel>
        </div>
        <div className="space-y-4">
          <Panel title="Summary">
            {application ? <Person name={fullName(candidateOf(db, application))} detail={roleOf(db, application).title} /> : <p className="text-sm text-muted">No candidate chosen.</p>}
            <p className="mt-3 text-sm">{date && time ? `${formatDate(date)}, ${time} to ${clock(minutes(time) + length)}` : "No time chosen."}</p>
            <p className="text-sm text-muted">
              {format} · {panel.length} on the panel
            </p>
            <Alert className="mt-3">Calendar and video meeting services are not connected. Nothing is sent to anyone.</Alert>
            <button type="submit" className={buttonClass({ className: "mt-3 w-full" })}>
              {existing ? "Save new time" : "Schedule Interview"}
            </button>
            <button type="button" onClick={() => router.back()} className={buttonClass({ variant: "outline", className: "mt-2 w-full" })}>
              Cancel
            </button>
          </Panel>
        </div>
      </form>
    </>
  );
}
