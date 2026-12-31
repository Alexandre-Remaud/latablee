import { getUnitLabel } from "@recipes/constants/labels"
import type { Recipe } from "@recipes/contract"
import {
  convertQuantity,
  formatQuantity,
  getConvertibleUnits,
  scaleQuantity
} from "@recipes/quantity"

export type AdjustedIngredient = {
  name: string
  unit: string
  amount: string
  alternatives: { unit: string; amount: string }[]
}

type Adjustments = {
  servings: number
  originalServings: number
  // Unit chosen by the reader, by ingredient index
  chosenUnits?: Record<number, string>
}

export function adjustIngredients(
  ingredients: Recipe["ingredients"],
  { servings, originalServings, chosenUnits = {} }: Adjustments
): AdjustedIngredient[] {
  return ingredients.map(({ name, quantity, unit: originalUnit }, i) => {
    const scaled = scaleQuantity(quantity, originalServings, servings)
    const alternatives = getConvertibleUnits(originalUnit).map((unit) => ({
      unit,
      amount: `${formatQuantity(convertQuantity(scaled, originalUnit, unit), unit)} ${getUnitLabel(unit)}`
    }))
    const chosen =
      alternatives.find(({ unit }) => unit === chosenUnits[i]) ??
      alternatives.find(({ unit }) => unit === originalUnit)!

    return { name, ...chosen, alternatives }
  })
}
