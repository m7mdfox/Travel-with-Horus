export function addCalendarDays(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function tomorrowInEgypt(now = new Date()) {
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Cairo" }).format(now);
  return addCalendarDays(today, 1);
}

export function isTravelDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
