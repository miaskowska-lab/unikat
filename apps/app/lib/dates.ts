// Dates are calendar days ("2027-01-05"), never timestamps, so a deadline
// is the same day for every student whatever their time zone. All maths is
// done in UTC to avoid daylight saving shifts.

export type ISODate = string;

const ISO = /^\d{4}-\d{2}-\d{2}$/;

function toUTC(d: ISODate): number {
  if (!ISO.test(d)) throw new Error(`Not a date: ${d}`);
  const [y, m, day] = d.split("-").map(Number);
  const t = Date.UTC(y, m - 1, day);
  if (new Date(t).getUTCDate() !== day) throw new Error(`Not a date: ${d}`);
  return t;
}

function fromUTC(t: number): ISODate {
  return new Date(t).toISOString().slice(0, 10);
}

const DAY = 86_400_000;

export function addDays(d: ISODate, n: number): ISODate {
  return fromUTC(toUTC(d) + n * DAY);
}

export function daysBetween(from: ISODate, to: ISODate): number {
  return Math.round((toUTC(to) - toUTC(from)) / DAY);
}

export function minDate(a: ISODate, b: ISODate): ISODate {
  return a <= b ? a : b;
}

export function maxDate(a: ISODate, b: ISODate): ISODate {
  return a >= b ? a : b;
}

/** Today's date in Warsaw, where the cron runs for. */
export function todayIn(timeZone = "Europe/Warsaw", now = new Date()): ISODate {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** 05.01.2027, the way Polish users write dates. */
export function formatDate(d: ISODate, locale: "pl" | "en" = "pl"): string {
  const [y, m, day] = d.split("-");
  if (locale === "pl") return `${day}.${m}.${y}`;
  return new Date(toUTC(d)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
