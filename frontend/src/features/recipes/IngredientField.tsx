import {
  useWatch,
  type Control,
  type UseFormRegister,
  type FieldErrors
} from "react-hook-form"
import type { RecipeFormData } from "@recipes/schema"
import { INGREDIENT_UNITS } from "@recipes/constants/ingredientUnits"

type IngredientFieldProps = {
  index: number
  control: Control<RecipeFormData>
  register: UseFormRegister<RecipeFormData>
  errors: FieldErrors<RecipeFormData>
  onDelete: () => void
  canDelete: boolean
}

export default function IngredientField({
  index,
  control,
  register,
  errors,
  onDelete,
  canDelete
}: IngredientFieldProps) {
  const fieldErrors = errors.ingredients?.[index]
  const id = useWatch({ control, name: `ingredients.${index}.id` })
  const steps = useWatch({ control, name: "steps" })
  const isLinked = steps.some((step) =>
    step.ingredients?.some(({ ingredientId }) => ingredientId === id)
  )
  // Without the delete button, its column goes to the field beside it
  const nameSpan = canDelete ? "col-span-2" : "col-span-3"
  const unitSpan = canDelete ? "col-span-2 sm:col-span-1" : "col-span-2"

  return (
    <div className="grid grid-cols-[2fr_3fr_auto] sm:grid-cols-[1fr_80px_140px_auto] items-start gap-2 p-3 bg-warm-50 border border-warm-200 rounded-xl sm:p-0 sm:bg-transparent sm:border-0 sm:rounded-none">
      <div className={`${nameSpan} sm:col-span-1`}>
        <input
          {...register(`ingredients.${index}.name`)}
          className="input-field"
          type="text"
          placeholder="Ingrédient (ex : Farine)"
          aria-label={`Nom de l'ingrédient ${index + 1}`}
        />
        {fieldErrors?.name && (
          <p className="error-message">{fieldErrors.name.message}</p>
        )}
      </div>

      <div>
        <input
          {...register(`ingredients.${index}.quantity`, {
            valueAsNumber: true
          })}
          className="input-field read-only:opacity-60"
          type="number"
          readOnly={isLinked}
          title={isLinked ? "Somme des quantités des étapes" : undefined}
          step="0.1"
          min="0"
          placeholder="Qté"
          aria-label={`Quantité de l'ingrédient ${index + 1}`}
        />
        {fieldErrors?.quantity && (
          <p className="error-message">{fieldErrors.quantity.message}</p>
        )}
      </div>

      <div className={unitSpan}>
        <select
          {...register(`ingredients.${index}.unit`)}
          className="select-field"
          aria-label={`Unité de l'ingrédient ${index + 1}`}
        >
          {INGREDIENT_UNITS.map((unit) => (
            <option key={unit.value} value={unit.value}>
              {unit.label}
            </option>
          ))}
        </select>
        {fieldErrors?.unit && (
          <p className="error-message">{fieldErrors.unit.message}</p>
        )}
      </div>

      {canDelete && (
        <button
          type="button"
          onClick={onDelete}
          className="col-start-3 row-start-1 sm:col-start-4 mt-1 p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          aria-label={`Supprimer l'ingrédient ${index + 1}`}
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
      )}
    </div>
  )
}
