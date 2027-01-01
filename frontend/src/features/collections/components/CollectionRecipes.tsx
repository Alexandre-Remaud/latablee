import { useState } from "react"
import { Link } from "@tanstack/react-router"
import type { CollectionRecipe } from "../contract"

type Props = {
  recipes: CollectionRecipe[]
  isOwner: boolean
  onMove: (from: number, to: number) => void
  onRemove: (recipeId: string) => void
}

const DRAG_TYPE = "application/x-collection-recipe"
const BUTTON_CLASS =
  "w-9 h-9 flex items-center justify-center rounded-full text-gray-500 hover:bg-warm-50 hover:text-warm-700 transition-colors disabled:opacity-30 disabled:pointer-events-none"

export default function CollectionRecipes({
  recipes,
  isOwner,
  onMove,
  onRemove
}: Props) {
  const [target, setTarget] = useState<number | null>(null)

  return (
    <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-8">
      {recipes.map((recipe, index) => (
        <li
          key={recipe._id}
          draggable={isOwner}
          onDragStart={(e) => {
            e.dataTransfer.setData(DRAG_TYPE, String(index))
            e.dataTransfer.effectAllowed = "move"
          }}
          onDragOver={(e) => {
            if (!isOwner || !e.dataTransfer.types.includes(DRAG_TYPE)) return
            e.preventDefault()
            setTarget(index)
          }}
          onDragLeave={() => setTarget(null)}
          onDrop={(e) => {
            const from = e.dataTransfer.getData(DRAG_TYPE)
            setTarget(null)
            if (!isOwner || !from) return
            e.preventDefault()
            onMove(Number(from), index)
          }}
          className={`rounded-xl ${isOwner ? "cursor-grab" : ""} ${
            target === index
              ? "outline-3 outline-warm-400 outline-offset-4"
              : ""
          }`}
        >
          <Link
            to="/recipes/$id"
            params={{ id: recipe._id }}
            draggable={false}
            className="group block"
          >
            <div className="aspect-[4/3] bg-warm-50 rounded-xl overflow-hidden">
              {(recipe.imageThumbnailUrl || recipe.imageUrl) && (
                <img
                  src={recipe.imageThumbnailUrl || recipe.imageUrl}
                  alt=""
                  draggable={false}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              )}
            </div>
            <p className="font-display text-lg text-gray-800 mt-3">
              {recipe.title}
            </p>
          </Link>
          {isOwner && (
            <div className="flex items-center -ml-2 mt-1">
              <button
                type="button"
                onClick={() => onMove(index, index - 1)}
                disabled={index === 0}
                aria-label={`Avancer ${recipe.title}`}
                className={BUTTON_CLASS}
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => onMove(index, index + 1)}
                disabled={index === recipes.length - 1}
                aria-label={`Reculer ${recipe.title}`}
                className={BUTTON_CLASS}
              >
                →
              </button>
              <button
                type="button"
                onClick={() => onRemove(recipe._id)}
                aria-label={`Retirer ${recipe.title} de la collection`}
                className="ml-auto px-2 h-9 text-sm text-gray-500 hover:text-red-600 transition-colors"
              >
                Retirer
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
