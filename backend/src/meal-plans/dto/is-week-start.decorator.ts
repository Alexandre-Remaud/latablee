import { ValidateBy } from "class-validator"

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/
const MONDAY = 1

export function isWeekStart(value: unknown): boolean {
  if (typeof value !== "string" || !ISO_DAY.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().startsWith(value) &&
    date.getUTCDay() === MONDAY
  )
}

export function IsWeekStart() {
  return ValidateBy({
    name: "isWeekStart",
    validator: {
      validate: isWeekStart,
      defaultMessage: () => "weekStart doit être un lundi au format AAAA-MM-JJ"
    }
  })
}
