const date = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
const longDate = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const formatDate = (iso: string) => (iso ? date.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`)) : "Not set");
export const formatLongDate = (iso: string) => longDate.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
export const formatMoney = (value: number) => `R ${String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, " ")}`;
export const initials = (name: string) => name.split(" ").filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
export const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 1000) / 10 : 0);
