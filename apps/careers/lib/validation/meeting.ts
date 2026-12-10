import { z } from "zod";
import type { Meeting } from "@/lib/mock-data/types";

/** South African public holidays inside the demonstration booking window. */
const holidays = ["2026-12-16", "2026-12-25", "2027-01-01"];

export const isNonWorkingDay = (iso: string) => {
  const day = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6 || holidays.includes(iso);
};

/** Tomorrow to 60 days ahead. */
export const bookingWindow = (today: string) => {
  const from = (days: number) => new Date(Date.parse(today) + days * 86_400_000).toISOString().slice(0, 10);
  return { min: from(1), max: from(60) };
};

/** Half-hour starts from 08:00 that finish by 17:00. */
export const timeSlots = (minutes: number) =>
  Array.from({ length: 19 }, (_, i) => 8 * 60 + i * 30)
    .filter((start) => start + minutes <= 17 * 60)
    .map((start) => `${String(Math.floor(start / 60)).padStart(2, "0")}:${start % 60 ? "30" : "00"}`);

export const rescheduleSchema = (meeting: Pick<Meeting, "date" | "time">, today: string) => {
  const { min, max } = bookingWindow(today);
  return z
    .object({
      date: z
        .string()
        .min(1, "Choose a date.")
        .refine((d) => !d || (d >= min && d <= max && !isNonWorkingDay(d)), "Choose a working day in the next 60 days."),
      time: z.string().min(1, "Choose a time."),
      note: z.string().trim().max(500, "Keep this under 500 characters."),
    })
    .refine((v) => v.date !== meeting.date || v.time !== meeting.time, { path: ["time"], message: "That is the current time. Choose another." });
};
