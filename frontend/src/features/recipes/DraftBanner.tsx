import { useState } from "react"
import { Link } from "@tanstack/react-router"
import toast from "react-hot-toast"
import { recipeService } from "@recipes/api"
import type { Recipe } from "@recipes/contract"

type Props = {
  recipeId: string
  onPublished: (recipe: Recipe) => void
}

export default function DraftBanner({ recipeId, onPublished }: Props) {
  const [isPublishing, setIsPublishing] = useState(false)

  async function publish() {
    setIsPublishing(true)
    try {
      onPublished(await recipeService.publishRecipe(recipeId))
      toast.success("Recette publiée !")
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erreur lors de la publication"
      )
      setIsPublishing(false)
    }
  }

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 bg-white border border-gray-200 rounded-xl p-4">
      <p className="flex-1 basis-60 text-gray-700">
        <strong className="text-gray-800">Brouillon.</strong> Vous seul pouvez
        voir cette recette.
      </p>
      <Link
        to="/recipes/$id/edit"
        params={{ id: recipeId }}
        className="px-4 py-2.5 text-sm font-medium text-warm-700 bg-warm-50 border border-warm-200 rounded-xl hover:bg-warm-100 transition-colors"
      >
        Modifier
      </Link>
      <button
        type="button"
        onClick={publish}
        disabled={isPublishing}
        className="px-4 py-2.5 text-sm font-medium text-white bg-warm-600 rounded-xl hover:bg-warm-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isPublishing ? "Publication..." : "Publier"}
      </button>
    </div>
  )
}
