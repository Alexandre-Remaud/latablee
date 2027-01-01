import { useEffect, useState } from "react"
import { Link, useNavigate } from "@tanstack/react-router"
import toast from "react-hot-toast"
import { recipeService } from "@recipes/api"
import { CATEGORIES } from "@recipes/constants/categories"
import { DISH_TYPES } from "@recipes/constants/dish-types"
import type { Recipe } from "@recipes/contract"
import RecipeFacts from "@recipes/RecipeFacts"
import { Route } from "@/routes/recipes/index"
import FavoriteButton from "@/features/favorites/FavoriteButton"
import { usePopularTags } from "@/features/tags/hooks"
import { usePageTitle } from "@/lib/usePageTitle"

const LIMIT = 21

function getPageTitle(category?: string, search?: string) {
  if (search) return `Résultats pour "${search}"`
  if (!category) return "Recettes"
  return CATEGORIES.find((c) => c.value === category)?.label ?? "Recettes"
}

// Same titles as the ones sent by the server (website-pages.ts)
function getTabTitle(category?: string) {
  const label = DISH_TYPES.find(([value]) => value === category)?.[1]
  return label ? `${label} : recettes maison` : "Recettes maison"
}

export default function Recipes() {
  const { category, search, tags: tagsParam, sort } = Route.useSearch()
  const navigate = useNavigate()
  usePageTitle(getTabTitle(category))
  const selectedTags = tagsParam ? tagsParam.split(",").filter(Boolean) : []
  const { data: popularTagsData } = usePopularTags()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [total, setTotal] = useState(0)
  const [skip, setSkip] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showTags, setShowTags] = useState(false)

  useEffect(() => {
    setLoading(true)
    setRecipes([])
    setSkip(0)
    setTotal(0)
    recipeService
      .getRecipes(
        category,
        search,
        0,
        LIMIT,
        tagsParam ? tagsParam.split(",").filter(Boolean) : undefined,
        sort
      )
      .then(({ data, total }) => {
        setRecipes(data)
        setTotal(total)
        setSkip(LIMIT)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [category, search, tagsParam, sort])

  async function handleLoadMore() {
    setLoadingMore(true)
    try {
      const { data, total: newTotal } = await recipeService.getRecipes(
        category,
        search,
        skip,
        LIMIT,
        selectedTags.length ? selectedTags : undefined,
        sort
      )
      setRecipes((prev) => [...prev, ...data])
      setTotal(newTotal)
      setSkip((prev) => prev + LIMIT)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erreur lors du chargement"
      )
    } finally {
      setLoadingMore(false)
    }
  }

  function handleTagClick(tag: string) {
    const next = selectedTags.includes(tag)
      ? selectedTags.filter((t) => t !== tag)
      : [...selectedTags, tag]
    navigate({
      to: "/recipes",
      search: (prev) => ({
        ...prev,
        tags: next.length ? next.join(",") : undefined
      })
    })
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto text-center py-12 text-red-500">
        {error}
      </div>
    )
  }

  const isFiltered = Boolean(search || category || selectedTags.length)
  const onlyCategory = category && !search && !selectedTags.length
  const visibleTags = [
    ...new Set([...selectedTags, ...popularTagsData.map(({ name }) => name)])
  ]

  function renderEmptyState() {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">
          {isFiltered
            ? onlyCategory
              ? "Aucune recette ici pour le moment."
              : "Aucune recette ne correspond à cette recherche."
            : "Aucune recette pour le moment."}
        </p>
        {!isFiltered && (
          <Link
            to="/recipes/add"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-warm-600 rounded-xl hover:bg-warm-700 transition-colors"
          >
            Ajouter une recette
          </Link>
        )}
      </div>
    )
  }

  const hasMore = recipes.length < total

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="font-display text-2xl font-bold text-gray-800 mb-4">
        {getPageTitle(category, search)}
      </h1>
      <div className="filters">
        <span className="count">
          {total} recette{total > 1 ? "s" : ""}
        </span>
        {visibleTags.length > 0 && (
          <button
            type="button"
            className="select-field"
            aria-expanded={showTags}
            onClick={() => setShowTags((s) => !s)}
          >
            Filtrer par tag
            {selectedTags.length > 0 && <b>{selectedTags.length}</b>}
          </button>
        )}
        <select
          aria-label="Trier par"
          value={sort ?? ""}
          onChange={(e) =>
            navigate({
              to: "/recipes",
              search: (prev) => ({
                ...prev,
                sort: e.target.value === "rating" ? "rating" : undefined
              })
            })
          }
          className="select-field"
        >
          <option value="">Plus récentes</option>
          <option value="rating">Mieux notées</option>
        </select>
        {(showTags || selectedTags.length > 0) && (
          <div className="taglist">
            {(showTags ? visibleTags : selectedTags).map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => handleTagClick(name)}
                aria-pressed={selectedTags.includes(name)}
                className={`text-sm px-3 py-1 rounded-full border transition-colors ${
                  selectedTags.includes(name)
                    ? "bg-warm-600 text-white border-warm-600"
                    : "bg-white text-gray-600 border-gray-200 hover:border-warm-400"
                }`}
              >
                {name}
                {selectedTags.includes(name) && (
                  <span aria-hidden="true"> ×</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading && (
        <p className="text-center py-12 text-gray-500">
          Chargement des recettes...
        </p>
      )}

      {!loading && recipes.length === 0 && renderEmptyState()}

      <ul className="rgrid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {recipes.map((recipe) => (
          <li
            key={recipe._id}
            className="rcard group relative bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
          >
            <Link
              to="/recipes/$id"
              params={{ id: recipe._id }}
              className="block"
            >
              <div className="rcard-img relative aspect-4/3 bg-warm-100 overflow-hidden">
                {recipe.imageThumbnailUrl ? (
                  <img
                    src={recipe.imageMediumUrl ?? recipe.imageThumbnailUrl}
                    alt={recipe.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg
                      width="36"
                      height="36"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-warm-300"
                    >
                      <path d="M2 12h20" />
                      <path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" />
                      <path d="m4 8 16-4" />
                      <path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="rcard-body p-4">
                <h2 className="font-display text-base font-semibold text-gray-800 mb-1 line-clamp-2 leading-snug">
                  {recipe.title}
                </h2>
                <p className="text-sm text-gray-400 line-clamp-2 mb-3 leading-relaxed">
                  {recipe.description}
                </p>
                <RecipeFacts recipe={recipe} />
              </div>
            </Link>

            <div className="rcard-fav absolute top-2.5 right-2.5 flex items-center bg-white/90 rounded-full px-2 py-1 shadow-sm">
              <FavoriteButton
                recipeId={recipe._id}
                initialFavorited={recipe.isFavorited ?? false}
                initialCount={recipe.favoritesCount ?? 0}
              />
            </div>
          </li>
        ))}
      </ul>

      {hasMore && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-warm-700 bg-warm-50 border border-warm-200 rounded-xl hover:bg-warm-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loadingMore ? "Chargement..." : "Voir plus"}
          </button>
        </div>
      )}
    </div>
  )
}
