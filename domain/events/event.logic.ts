function toDateOnly(value: Date): Date {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}

function parseEventDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export const EVENT_DURATIONS = [30, 60, 120, 180, 1440] as const;

// Compact card label only; keep the full location for event details and maps.
export function formatEventAddress(location: string): string {
  const parts = location.split(",").map((part) => part.trim()).filter(Boolean);
  const cityIndex = parts.findIndex((part) => /^(?:г\.?\s*)?Уфа$/i.test(part));

  return cityIndex >= 0 && cityIndex < parts.length - 1
    ? parts.slice(cityIndex + 1).join(", ")
    : location.trim();
}

export function isValidEventSchedule(startDate: unknown, durationMinutes: unknown): boolean {
  if (startDate !== null && startDate !== undefined) {
    if (typeof startDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return false;
    const date = new Date(`${startDate}T00:00:00Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== startDate) return false;
  }
  if (durationMinutes !== null && durationMinutes !== undefined) {
    if (!startDate || typeof durationMinutes !== "number" || !EVENT_DURATIONS.some((value) => value === durationMinutes)) return false;
  }
  return true;
}

export function formatEventDateLabel(isoDate: string | null, now = new Date()): string {
  if (!isoDate) return "Без даты";

  const eventDate = toDateOnly(parseEventDate(isoDate));
  const today = toDateOnly(now);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (eventDate.getTime() === today.getTime()) return "Сегодня";
  if (eventDate.getTime() === tomorrow.getTime()) return "Завтра";

  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
  })
    .format(eventDate)
    .replace(/\s*г\./, "")
    .replace(".", "");
}
