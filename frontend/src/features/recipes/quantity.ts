export const DEFAULT_SERVINGS = 4
export const MIN_SERVINGS = 1
export const MAX_SERVINGS = 100

// Factor of each unit relative to the smallest one of its group
const CONVERTIBLE_UNITS: Record<string, number>[] = [
  { g: 1, kg: 1000 },
  { ml: 1, cl: 10, l: 1000 },
  { tsp: 1, tbsp: 3 }
]

const FRACTIONS: Record<number, string> = { 0.25: "¼", 0.5: "½", 0.75: "¾" }
const UNITS_WITH_FRACTIONS = ["pcs", "tbsp", "tsp"]

function findGroup(unit: string) {
  return CONVERTIBLE_UNITS.find((group) => unit in group)
}

export function getConvertibleUnits(unit: string): string[] {
  const group = findGroup(unit)
  return group ? Object.keys(group) : [unit]
}

export function convertQuantity(quantity: number, from: string, to: string) {
  const group = findGroup(from)
  if (!group || !(to in group)) return quantity
  return (quantity * group[from]) / group[to]
}

export function scaleQuantity(quantity: number, from: number, to: number) {
  return from > 0 ? (quantity * to) / from : quantity
}

function roundQuantity(quantity: number) {
  if (quantity >= 100) return Math.round(quantity)
  if (quantity >= 10) return Math.round(quantity * 10) / 10
  if (quantity >= 0.1) return Math.round(quantity * 100) / 100
  return Number(quantity.toPrecision(2))
}

export function formatQuantity(quantity: number, unit: string) {
  const rounded = roundQuantity(quantity)
  const whole = Math.floor(rounded)
  const fraction = FRACTIONS[Math.round((rounded - whole) * 100) / 100]

  if (fraction && UNITS_WITH_FRACTIONS.includes(unit)) {
    return whole > 0 ? `${whole} ${fraction}` : fraction
  }
  return rounded.toLocaleString("fr-FR", { maximumFractionDigits: 6 })
}
