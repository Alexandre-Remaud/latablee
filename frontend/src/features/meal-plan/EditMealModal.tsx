import { useState } from "react"
import { Link } from "@tanstack/react-router"
import Modal from "@/components/Modal"
import ServingsSelector from "@recipes/ServingsSelector"
import type { Meal, MealSlot } from "./contract"
import { DAYS, SLOTS } from "./week"

type Props = {
  meal: Meal
  onSave: (meal: Meal) => void
  onRemove: () => void
  onClose: () => void
}

export default function EditMealModal({
  meal,
  onSave,
  onRemove,
  onClose
}: Props) {
  const [draft, setDraft] = useState(meal)

  return (
    <Modal title={meal.recipe.title} onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault()
          onSave(draft)
        }}
      >
        <ServingsSelector
          servings={draft.servings}
          originalServings={meal.servings}
          onChange={(servings) => setDraft({ ...draft, servings })}
        />
        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="label-field">Jour</span>
            <select
              value={draft.day}
              onChange={(e) =>
                setDraft({ ...draft, day: Number(e.target.value) })
              }
              className="select-field"
            >
              {DAYS.map((label, day) => (
                <option key={label} value={day}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="label-field">Repas</span>
            <select
              value={draft.slot}
              onChange={(e) =>
                setDraft({ ...draft, slot: e.target.value as MealSlot })
              }
              className="select-field"
            >
              {SLOTS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <Link
          to="/recipes/$id"
          params={{ id: meal.recipeId }}
          className="inline-block text-sm text-warm-600 hover:text-warm-700 underline underline-offset-2"
        >
          Voir la recette
        </Link>
        <div className="flex justify-between gap-3">
          <button
            type="button"
            onClick={onRemove}
            className="px-4 py-2 text-sm font-medium text-red-500 border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
          >
            Retirer
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-warm-600 rounded-xl hover:bg-warm-700 transition-colors"
          >
            Enregistrer
          </button>
        </div>
      </form>
    </Modal>
  )
}
