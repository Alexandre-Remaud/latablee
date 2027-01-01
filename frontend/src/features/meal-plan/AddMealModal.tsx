import { useState } from "react"
import Modal from "@/components/Modal"
import type { Recipe } from "@recipes/contract"
import { DEFAULT_SERVINGS } from "@recipes/quantity"
import ServingsSelector from "@recipes/ServingsSelector"
import RecipePicker from "@recipes/RecipePicker"
import RecipeThumbnail from "@recipes/RecipeThumbnail"

type Props = {
  title: string
  onAdd: (recipe: Recipe, servings: number) => void
  onClose: () => void
}

export default function AddMealModal({ title, onAdd, onClose }: Props) {
  const [selected, setSelected] = useState<Recipe | null>(null)
  const [servings, setServings] = useState(DEFAULT_SERVINGS)

  function select(recipe: Recipe) {
    setSelected(recipe)
    setServings(recipe.servings ?? DEFAULT_SERVINGS)
  }

  if (selected) {
    return (
      <Modal title={title} onClose={onClose}>
        <div className="flex items-center gap-3 mb-5">
          <RecipeThumbnail url={selected.imageThumbnailUrl} size="w-16 h-16" />
          <p className="font-medium text-gray-800">{selected.title}</p>
        </div>
        <ServingsSelector
          servings={servings}
          originalServings={selected.servings ?? DEFAULT_SERVINGS}
          onChange={setServings}
        />
        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800"
          >
            Retour
          </button>
          <button
            type="button"
            onClick={() => onAdd(selected, servings)}
            className="px-4 py-2 text-sm font-medium text-white bg-warm-600 rounded-xl hover:bg-warm-700 transition-colors"
          >
            Ajouter
          </button>
        </div>
      </Modal>
    )
  }

  return (
    <Modal title={title} onClose={onClose}>
      <RecipePicker onSelect={select} />
    </Modal>
  )
}
