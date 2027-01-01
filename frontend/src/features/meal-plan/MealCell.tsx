import { useState } from "react"
import type { Meal } from "./contract"
import RecipeThumbnail from "@recipes/RecipeThumbnail"

type Props = {
  label: string
  // Index of each meal in the week, used to identify it
  meals: { meal: Meal; index: number }[]
  onAdd: () => void
  onEdit: (index: number) => void
  onRemove: (index: number) => void
  onDropMeal: (index: number) => void
}

const DRAG_TYPE = "application/x-meal-index"

export default function MealCell({
  label,
  meals,
  onAdd,
  onEdit,
  onRemove,
  onDropMeal
}: Props) {
  const [isTarget, setIsTarget] = useState(false)

  return (
    <div
      role="group"
      aria-label={label}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes(DRAG_TYPE)) return
        e.preventDefault()
        setIsTarget(true)
      }}
      onDragLeave={() => setIsTarget(false)}
      onDrop={(e) => {
        const index = e.dataTransfer.getData(DRAG_TYPE)
        if (!index) return
        e.preventDefault()
        setIsTarget(false)
        onDropMeal(Number(index))
      }}
      className={`h-full min-h-24 flex flex-col gap-2 p-2 rounded-xl border transition-colors ${
        isTarget ? "bg-warm-100 border-warm-400" : "bg-white border-gray-100"
      }`}
    >
      {meals.map(({ meal, index }) => (
        <div
          key={index}
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData(DRAG_TYPE, String(index))
            e.dataTransfer.effectAllowed = "move"
          }}
          className="relative bg-warm-50 rounded-lg cursor-grab active:cursor-grabbing"
        >
          <button
            type="button"
            onClick={() => onEdit(index)}
            className="w-full flex lg:flex-col items-center lg:items-start gap-2 p-2 pr-8 lg:pr-2 text-left"
          >
            <RecipeThumbnail
              url={meal.recipe.imageThumbnailUrl}
              size="w-12 h-12 lg:w-full lg:h-14"
            />
            <span className="min-w-0">
              <span className="block text-xs font-medium text-gray-800 line-clamp-2">
                {meal.recipe.title}
              </span>
              <span className="block text-xs text-gray-500">
                {meal.servings} pers.
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => onRemove(index)}
            aria-label={`Retirer ${meal.recipe.title}`}
            className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center rounded-full bg-white/90 text-gray-500 hover:text-red-500 transition-colors"
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={onAdd}
        aria-label={`Ajouter une recette : ${label}`}
        className="mt-auto w-full py-1.5 text-gray-400 border border-dashed border-gray-200 rounded-lg hover:border-warm-400 hover:text-warm-600 transition-colors"
      >
        +
      </button>
    </div>
  )
}
