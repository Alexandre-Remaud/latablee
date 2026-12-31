import { useEffect, useState } from "react"
import Modal from "@/components/Modal"
import { favoritesApi } from "@/features/favorites/api"
import { recipeService } from "@recipes/api"
import type { Recipe } from "@recipes/contract"
import { DEFAULT_SERVINGS } from "@recipes/quantity"
import ServingsSelector from "@recipes/ServingsSelector"
import RecipeThumbnail from "./RecipeThumbnail"

type Props = {
  title: string
  onAdd: (recipe: Recipe, servings: number) => void
  onClose: () => void
}

const RESULTS_LIMIT = 12
const SEARCH_DELAY_MS = 250

export default function AddMealModal({ title, onAdd, onClose }: Props) {
  const [search, setSearch] = useState("")
  const [recipes, setRecipes] = useState<Recipe[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Recipe | null>(null)
  const [servings, setServings] = useState(DEFAULT_SERVINGS)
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
      {!error && recipes?.length === 0 && (
        <p className="text-sm text-gray-500 py-4">
          {query
            ? "Aucune recette trouvée."
            : "Aucun favori pour le moment. Cherchez une recette par son titre."}
        </p>
      )}
      <ul className="space-y-1">
        {recipes?.map((recipe) => (
          <li key={recipe._id}>
            <button
              type="button"
              onClick={() => select(recipe)}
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
    </Modal>
  )
}
