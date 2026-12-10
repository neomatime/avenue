"use client";

import { Alert, DateTimePicker, EmptyState, Overlay, Textarea, buttonClass, cn } from "@avenue/ui";
import { CalendarDays, Clock, Video } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Controller } from "react-hook-form";
import { FormDialog, NotifyProvider, useNotify } from "@/features/candidate-profile/ui";
import { useDemo } from "@/features/demo-state";
import { DEMO_TODAY, opportunities } from "@/lib/mock-data/opportunities";
import type { Meeting, MeetingStatus } from "@/lib/mock-data/types";
import { visibleMeetings } from "@/lib/profile";
import { bookingWindow, isNonWorkingDay, rescheduleSchema, timeSlots } from "@/lib/validation/meeting";

const day = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const badges: Record<MeetingStatus, [string, string]> = {
  invited: ["Needs your reply", "bg-ice text-blue"],
  confirmed: ["Confirmed", "bg-success-soft text-success"],
  "new-time-requested": ["New time requested", "bg-ice-soft text-muted"],
};

function List() {
  const { meetings, setMeetings, applications } = useDemo();
  const notify = useNotify();
  const [joining, setJoining] = useState<Meeting | null>(null);
  const [moving, setMoving] = useState<Meeting | null>(null);

  const mine = visibleMeetings(meetings, applications);
  const upcoming = mine.filter((m) => m.date >= DEMO_TODAY).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const past = mine.filter((m) => m.date < DEMO_TODAY);
  const update = (id: string, patch: Partial<Meeting>) => setMeetings((all) => all.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const role = (reference: string) => opportunities.find((o) => o.slug === applications.find((a) => a.reference === reference)?.opportunitySlug)?.title;

  const card = (meeting: Meeting, over = false) => {
    const [label, tone] = over ? ["Completed", "bg-ice-soft text-muted"] : badges[meeting.status];
    return (
      <li key={meeting.id} className="rounded-lg border border-line bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">{meeting.title}</h3>
            <p className="text-sm">
              <Link href={`/account/applications/${meeting.applicationReference}`} className="text-blue underline underline-offset-2">
                {role(meeting.applicationReference)}
              </Link>{" "}
              · with {meeting.host}
            </p>
          </div>
          <span className={cn("rounded-md px-2.5 py-1 text-xs font-semibold", tone)}>{label}</span>
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
          <li className="flex items-center gap-2">
            <CalendarDays aria-hidden="true" className="size-4" /> {day.format(new Date(meeting.date))}
          </li>
          <li className="flex items-center gap-2">
            <Clock aria-hidden="true" className="size-4" /> {meeting.time} SAST · {meeting.minutes} minutes
          </li>
          <li className="flex items-center gap-2">
            <Video aria-hidden="true" className="size-4" /> {meeting.service}
          </li>
        </ul>
        {meeting.proposed && !over && (
          <p className="mt-3 rounded-md bg-ice-soft px-3 py-2 text-sm">
            You suggested <strong className="font-semibold">{day.format(new Date(meeting.proposed.date))} at {meeting.proposed.time}</strong>.{meeting.proposed.note && ` “${meeting.proposed.note}”`}
          </p>
        )}
        {!over && (
          <div className="mt-4 flex flex-wrap gap-3">
            {meeting.status === "invited" && (
              <button
                type="button"
                onClick={() => {
                  update(meeting.id, { status: "confirmed" });
                  notify("Interview confirmed.");
                }}
                className={buttonClass({ size: "sm" })}
              >
                Confirm
              </button>
            )}
            {meeting.status === "confirmed" && (
              <button type="button" onClick={() => setJoining(meeting)} className={buttonClass({ size: "sm" })}>
                <Video aria-hidden="true" className="size-4" /> Join meeting
              </button>
            )}
            {meeting.status !== "new-time-requested" && (
              <button type="button" onClick={() => setMoving(meeting)} className={buttonClass({ variant: "outline", size: "sm" })}>
                Request another time
              </button>
            )}
          </div>
        )}
      </li>
    );
  };

  return (
    <div className="space-y-6">
      <Alert>These interviews are examples. No invitation or reply is sent, and no call is set up.</Alert>
      <section aria-labelledby="upcoming">
        <h2 id="upcoming" className="mb-3 text-2xl">
          Upcoming
        </h2>
        {upcoming.length ? (
          <ul className="space-y-3">{upcoming.map((m) => card(m))}</ul>
        ) : (
          <EmptyState icon={<CalendarDays aria-hidden="true" />} title="No interviews scheduled">
            Invitations appear here when a hiring team sets up a meeting.
          </EmptyState>
        )}
      </section>
      {past.length > 0 && (
        <section aria-labelledby="past">
          <h2 id="past" className="mb-3 text-2xl">
            Past
          </h2>
          <ul className="space-y-3">{past.map((m) => card(m, true))}</ul>
        </section>
      )}

      {joining && (
        <Overlay open onOpenChange={(open) => !open && setJoining(null)} title={`Join on ${joining.service}`} description={`In the live service this opens your ${joining.service} meeting in a new tab. This demonstration has no real meeting to join.`}>
          <div className="flex justify-end">
            <button type="button" onClick={() => setJoining(null)} className={buttonClass()}>
              Close
            </button>
          </div>
        </Overlay>
      )}
      {moving && (
        <FormDialog
          title="Request another time"
          description="The hiring team would receive your suggestion and send a new invitation."
          schema={rescheduleSchema(moving, DEMO_TODAY)}
          values={{ date: "", time: "", note: "" }}
          done="Request noted."
          submit="Request this time"
          onSave={(proposed) => update(moving.id, { status: "new-time-requested", proposed })}
          onClose={() => setMoving(null)}
        >
          {({ register, control, formState: { errors } }) => (
            <>
              <p className="rounded-md bg-ice-soft px-3 py-2 text-sm">
                Currently {day.format(new Date(moving.date))} at {moving.time} · {moving.minutes} minutes
              </p>
              <Controller
                control={control}
                name="date"
                render={({ field: date }) => (
                  <Controller
                    control={control}
                    name="time"
                    render={({ field: time }) => (
                      <DateTimePicker
                        id="new-slot"
                        label="New date and time (SAST)"
                        required
                        date={date.value}
                        time={time.value}
                        onChange={(nextDate, nextTime) => {
                          date.onChange(nextDate);
                          time.onChange(nextTime);
                        }}
                        {...bookingWindow(DEMO_TODAY)}
                        isUnavailable={isNonWorkingDay}
                        times={timeSlots(moving.minutes)}
                        isTimeUnavailable={(day, slot) => day === moving.date && slot === moving.time}
                        error={errors.date && errors.time ? "Choose a date and time." : (errors.date?.message ?? errors.time?.message)}
                      />
                    )}
                  />
                )}
              />
              <p className="text-xs text-muted">Working days in the next 60 days. Weekends and public holidays are unavailable.</p>
              <Textarea {...register("note")} label="Anything the hiring team should know?" optional rows={3} error={errors.note?.message} />
            </>
          )}
        </FormDialog>
      )}
    </div>
  );
}

export function Meetings() {
  return (
    <NotifyProvider>
      <List />
    </NotifyProvider>
  );
}
