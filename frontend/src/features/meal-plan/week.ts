import type { MealSlot } from "./contract"

export const SLOTS: { value: MealSlot; label: string }[] = [
  { value: "breakfast", label: "Petit-déjeuner" },
  { value: "lunch", label: "Déjeuner" },
  { value: "dinner", label: "Dîner" }
]

export const DAYS = [
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
  "Dimanche"
]

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/

// Days are handled at midnight UTC so that clock changes never shift them
function parseDay(day: string) {
  return new Date(`${day}T00:00:00Z`)
}

export function addDays(day: string, count: number) {
  const date = parseDay(day)
  date.setUTCDate(date.getUTCDate() + count)
  return date.toISOString().slice(0, 10)
}

export function toIsoDay(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function getDayIndex(day: string) {
  return (parseDay(day).getUTCDay() + 6) % 7
}

export function getWeekStart(day: string) {
  return addDays(day, -getDayIndex(day))
}

export function parseWeek(value: unknown): string | undefined {
  if (typeof value !== "string" || !ISO_DAY.test(value)) return undefined
  if (Number.isNaN(parseDay(value).getTime())) return undefined
  return getWeekStart(value)
}

export function formatDay(day: string, options: Intl.DateTimeFormatOptions) {
  return parseDay(day).toLocaleDateString("fr-FR", {
    ...options,
    timeZone: "UTC"
  })
}

export function formatWeek(weekStart: string) {
  const start = formatDay(weekStart, { day: "numeric", month: "short" })
  const end = formatDay(addDays(weekStart, 6), {
    day: "numeric",
    month: "short",
    year: "numeric"
  })
  return `${start} – ${end}`
}
