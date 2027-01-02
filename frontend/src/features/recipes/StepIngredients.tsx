import { useWatch, type Control, type FieldErrors } from "react-hook-form"
import type { RecipeFormData, StepIngredientData } from "@recipes/schema"
import { getUnitLabel } from "@recipes/constants/labels"
import { formatQuantity } from "@recipes/quantity"

type Props = {
  index: number
  control: Control<RecipeFormData>
  errors: FieldErrors<RecipeFormData>
  onChange: (links: StepIngredientData[]) => void
}

export default function StepIngredients({
  index,
  control,
  errors,
  onChange
}: Props) {
  const ingredients = useWatch({ control, name: "ingredients" })
  const steps = useWatch({ control, name: "steps" })
  const links = steps[index]?.ingredients ?? []
  const linkErrors = errors.steps?.[index]?.ingredients

  const countUses = (id: string) =>
    steps.filter((step) =>
      step.ingredients?.some(({ ingredientId }) => ingredientId === id)
    ).length
  const available = ingredients
    .filter(
      ({ id, name }) =>
        name.trim() && !links.some(({ ingredientId }) => ingredientId === id)
    )
    .map((ingredient) => ({
      ...ingredient,
      isUsed: countUses(ingredient.id) > 0
    }))
    .sort((a, b) => Number(a.isUsed) - Number(b.isUsed))

  return (
    <div role="group" aria-label={`Ingrédients de l'étape ${index + 1}`}>
      <p className="label-field">Ingrédients de l&apos;étape</p>

      {links.length > 0 && (
        <ul className="space-y-2 mb-3">
          {links.map(({ ingredientId, quantity }, i) => {
            const ingredient = ingredients.find(({ id }) => id === ingredientId)
            if (!ingredient) return null
            const { name, unit } = ingredient
            const error = linkErrors?.[i]?.quantity

            return (
              <li key={ingredientId}>
                <div className="flex items-center gap-2">
                  <span className="flex-1 min-w-0 break-words text-gray-800">
                    {name}
                    <span className="block text-sm text-gray-500">
                      {getUnitLabel(unit)}
                    </span>
                  </span>
                  <input
                    className="input-field !w-24 shrink-0"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min="0"
                    placeholder="Qté"
                    defaultValue={Number.isNaN(quantity) ? "" : quantity}
                    autoFocus={Number.isNaN(quantity)}
                    onChange={(e) =>
                      onChange(
                        links.map((link) =>
                          link.ingredientId === ingredientId
                            ? { ...link, quantity: e.target.valueAsNumber }
                            : link
                        )
                      )
                    }
                    aria-label={`Quantité de ${name} pour l'étape ${index + 1}`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange(
                        links.filter(
                          (link) => link.ingredientId !== ingredientId
                        )
                      )
                    }
                    className="shrink-0 p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    aria-label={`Retirer ${name} de l'étape ${index + 1}`}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                {error && <p className="error-message">{error.message}</p>}
                {countUses(ingredientId) > 1 && (
                  <p className="text-xs text-gray-500">
                    Total de la recette :{" "}
                    {formatQuantity(ingredient.quantity || 0, unit)}{" "}
                    {getUnitLabel(unit)}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {available.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {available.map(({ id, name, quantity, isUsed }) => (
            <button
              key={id}
              type="button"
              onClick={() =>
                onChange([
                  ...links,
                  // The first step takes it all, the next ones their own part
                  { ingredientId: id, quantity: isUsed ? NaN : quantity }
                ])
              }
              className={`min-h-11 px-3 text-sm text-left border border-warm-200 rounded-xl hover:bg-warm-100 transition-colors ${
                isUsed ? "border-dashed text-gray-500" : "text-warm-700"
              }`}
              aria-label={`Ajouter ${name} à l'étape ${index + 1}`}
            >
              + {name}
            </button>
          ))}
        </div>
      ) : (
        links.length === 0 && (
          <p className="text-sm text-gray-500">
            Ajoutez d&apos;abord les ingrédients de la recette, plus haut.
          </p>
        )
      )}
    </div>
  )
}
