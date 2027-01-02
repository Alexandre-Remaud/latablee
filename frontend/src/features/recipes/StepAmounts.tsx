import type { StepAmount } from "@recipes/adjustedIngredients"

export default function StepAmounts({ amounts }: { amounts: StepAmount[] }) {
  if (amounts.length === 0) return null

  return (
    <ul
      aria-label="Ingrédients de l'étape"
      className="flex flex-wrap gap-x-4 gap-y-1 mb-2 text-sm text-gray-700"
    >
      {amounts.map(({ name, amount }, i) => (
        <li key={i} className="!p-0">
          {amount && <span className="font-semibold">{amount}</span>} {name}
        </li>
      ))}
    </ul>
  )
}
