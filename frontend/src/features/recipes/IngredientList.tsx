import type { AdjustedIngredient } from "@recipes/adjustedIngredients"

type Props = {
  ingredients: AdjustedIngredient[]
  onUnitChange: (index: number, unit: string) => void
}

export default function IngredientList({ ingredients, onUnitChange }: Props) {
  return (
    <ul className="space-y-1.5">
      {ingredients.map(({ name, unit, amount, alternatives }, i) => (
        <li key={i} className="text-sm text-gray-700">
          {alternatives.length > 1 ? (
            <select
              value={unit}
              onChange={(e) => onUnitChange(i, e.target.value)}
              aria-label={`Unité pour ${name}`}
              className="[field-sizing:content] py-0.5 font-medium text-gray-800 bg-transparent border-b border-dashed border-warm-300 hover:border-warm-600 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-warm-300 rounded-sm"
            >
              {alternatives.map((alternative) => (
                <option key={alternative.unit} value={alternative.unit}>
                  {alternative.amount}
                </option>
              ))}
            </select>
          ) : (
            <span className="font-medium">{amount}</span>
          )}{" "}
          — {name}
        </li>
      ))}
    </ul>
  )
}
