import { useState } from "react"
import { getUnitLabel } from "@recipes/constants/labels"
import type { Recipe } from "@recipes/contract"
import {
  convertQuantity,
  formatQuantity,
  getConvertibleUnits,
  scaleQuantity
} from "@recipes/quantity"

type Props = {
  ingredients: Recipe["ingredients"]
  servings: number
  originalServings: number
}

export default function IngredientList({
  ingredients,
  servings,
  originalServings
}: Props) {
  const [chosenUnits, setChosenUnits] = useState<Record<number, string>>({})

  return (
    <ul className="space-y-1.5">
      {ingredients.map((ingredient, i) => {
        const quantity = scaleQuantity(
          ingredient.quantity,
          originalServings,
          servings
        )
        const unit = chosenUnits[i] ?? ingredient.unit
        const units = getConvertibleUnits(ingredient.unit)
        const getAmount = (target: string) =>
          `${formatQuantity(convertQuantity(quantity, ingredient.unit, target), target)} ${getUnitLabel(target)}`

        return (
          <li key={i} className="text-sm text-gray-700">
            {units.length > 1 ? (
              <select
                value={unit}
                onChange={(e) =>
                  setChosenUnits((prev) => ({ ...prev, [i]: e.target.value }))
                }
                aria-label={`Unité pour ${ingredient.name}`}
                className="[field-sizing:content] py-0.5 font-medium text-gray-800 bg-transparent border-b border-dashed border-warm-300 hover:border-warm-600 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-warm-300 rounded-sm"
              >
                {units.map((target) => (
                  <option key={target} value={target}>
                    {getAmount(target)}
                  </option>
                ))}
              </select>
            ) : (
              <span className="font-medium">{getAmount(unit)}</span>
            )}{" "}
            — {ingredient.name}
          </li>
        )
      })}
    </ul>
  )
}
