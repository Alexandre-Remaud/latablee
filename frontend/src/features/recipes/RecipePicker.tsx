import { useEffect, useState } from "react"
import { favoritesApi } from "@/features/favorites/api"
import { recipeService } from "@recipes/api"
import type { Recipe } from "@recipes/contract"
import RecipeThumbnail from "@recipes/RecipeThumbnail"

type Props = {
  onSelect: (recipe: Recipe) => void
  excludedIds?: string[]
}

const RESULTS_LIMIT = 12
const SEARCH_DELAY_MS = 250

// The favorites, or the recipes found by title
export default function RecipePicker({ onSelect, excludedIds = [] }: Props) {
  const [search, setSearch] = useState("")
  const [recipes, setRecipes] = useState<Recipe[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const query = search.trim()

  useEffect(() => {
    let isStale = false
    const timeout = setTimeout(
      async () => {
        try {
          const { data } = query
            ? await recipeService.getRecipes(undefined, query, 0, RESULTS_LIMIT)
            : await favoritesApi.getMyFavorites(0, RESULTS_LIMIT)
          if (isStale) return
          setRecipes(data)
          setError(null)
        } catch (err) {
          if (isStale) return
          setError(err instanceof Error ? err.message : "Erreur de chargement")
        }
      },
      query ? SEARCH_DELAY_MS : 0
    )
    return () => {
      isStale = true
      clearTimeout(timeout)
    }
  }, [query])

  const choices = recipes?.filter(({ _id }) => !excludedIds.includes(_id))

  return (
    <>
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Rechercher une recette"
        aria-label="Rechercher une recette"
        autoFocus
        className="input-field mb-4"
      />
      <p className="text-xs font-medium text-gray-500 mb-2">
        {query ? "Résultats" : "Mes favoris"}
      </p>
      {error && <p className="text-sm text-red-500">{error}</p>}
      {!error && choices?.length === 0 && (
        <p className="text-sm text-gray-500 py-4">
          {query
            ? "Aucune recette trouvée."
            : "Aucun favori pour le moment. Cherchez une recette par son titre."}
        </p>
      )}
      <ul className="space-y-1">
        {choices?.map((recipe) => (
          <li key={recipe._id}>
            <button
              type="button"
              onClick={() => onSelect(recipe)}
              className="w-full flex items-center gap-3 p-2 text-left rounded-xl hover:bg-warm-50 transition-colors"
            >
              <RecipeThumbnail
                url={recipe.imageThumbnailUrl}
                size="w-12 h-12"
              />
              <span className="text-sm font-medium text-gray-800">
                {recipe.title}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
