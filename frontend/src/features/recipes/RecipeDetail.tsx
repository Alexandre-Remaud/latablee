import { useEffect, useMemo, useState } from "react"
import { Link, useParams, useNavigate } from "@tanstack/react-router"
import toast from "react-hot-toast"
import { recipeService } from "@recipes/api"
import { DEFAULT_SERVINGS } from "@recipes/quantity"
import { adjustIngredients } from "@recipes/adjustedIngredients"
import IngredientList from "@recipes/IngredientList"
import ServingsSelector from "@recipes/ServingsSelector"
import RecipeAuthor from "@recipes/RecipeAuthor"
import RecipeBadges from "@recipes/RecipeBadges"
import ConfirmDialog from "@/components/ConfirmDialog"
import type { Recipe } from "@recipes/contract"
import { useAuth } from "@/features/auth/hooks"
import FavoriteButton from "@/features/favorites/FavoriteButton"
import ShareButton from "@/features/sharing/ShareButton"
import AddToListButton from "@/features/shopping-lists/AddToListButton"
import AddToCollectionButton from "@/features/collections/components/AddToCollectionButton"
import PrintButtons from "@/features/print/PrintButtons"
import PrintableRecipe from "@/features/print/PrintableRecipe"
import { toRecipeSheet } from "@/features/print/recipeSheet"
import RecipeHead from "@/features/sharing/RecipeHead"
import ReviewSummary from "@/features/reviews/ReviewSummary"
import ReviewForm from "@/features/reviews/ReviewForm"
import ReviewList from "@/features/reviews/ReviewList"
import { useRecipeReviews } from "@/features/reviews/hooks"

export default function RecipeDetail() {
  const { id } = useParams({ from: "/recipes/$id" })
  const navigate = useNavigate()
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [chosenServings, setChosenServings] = useState<number | null>(null)
  const [chosenUnits, setChosenUnits] = useState<Record<number, string>>({})
  const { user } = useAuth()

  const isOwner = user && recipe && recipe.userId === user._id
  const isAdmin = user?.role === "admin"

  useEffect(() => {
    recipeService
      .getRecipe(id)
      .then((loaded) => {
        setRecipe(loaded)
        setChosenServings(null)
        setChosenUnits({})
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  function handleTagClick(tag: string) {
    navigate({ to: "/recipes", search: { tags: tag } })
  }

  async function handleDelete() {
    try {
      await recipeService.deleteRecipe(id)
      toast.success("Recette supprimée")
      navigate({ to: "/recipes" })
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erreur lors de la suppression"
      )
      setShowDeleteDialog(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto text-center py-12 text-gray-500">
        Chargement de la recette...
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto text-center py-12 text-red-500">
        {error}
      </div>
    )
  }

  if (!recipe) return null

  const originalServings = recipe.servings ?? DEFAULT_SERVINGS
  const servings = chosenServings ?? originalServings
  const ingredients = adjustIngredients(recipe.ingredients, {
    servings,
    originalServings,
    chosenUnits
  })
  const sheet = toRecipeSheet(recipe, ingredients, servings)
  const sortedSteps = [...recipe.steps].sort((a, b) => a.order - b.order)

  return (
    <>
      <PrintableRecipe sheet={sheet} />
      <div className="rd max-w-5xl mx-auto print:hidden">
        <RecipeHead recipe={recipe} />
        <div className="bleed">
          <div
            className="rd-hero"
            data-photo={recipe.imageMediumUrl ? "" : undefined}
          >
            <div className="rd-head">
              <Link
                to="/recipes"
                className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-warm-600 transition-colors"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
                Retour aux recettes
              </Link>
              <h1>{recipe.title}</h1>
              <p className="rd-desc">{recipe.description}</p>
              {recipe.userId && <RecipeAuthor userId={recipe.userId} />}
              <dl>
                {!!recipe.prepTime && (
                  <div>
                    <dt>Préparation</dt>
                    <dd>{recipe.prepTime} min</dd>
                  </div>
                )}
                {!!recipe.cookTime && (
                  <div>
                    <dt>Cuisson</dt>
                    <dd>{recipe.cookTime} min</dd>
                  </div>
                )}
                <div>
                  <dt>Avis</dt>
                  <dd>
                    <ReviewSummary
                      averageRating={recipe.averageRating ?? 0}
                      ratingsCount={recipe.ratingsCount ?? 0}
                    />
                  </dd>
                </div>
              </dl>
              <RecipeBadges
                recipe={{ ...recipe, cookTime: undefined }}
                onTagClick={handleTagClick}
              />
              <Link
                to="/recipes/$id/cook"
                params={{ id }}
                search={servings !== originalServings ? { servings } : {}}
                className="rd-cook inline-flex items-center gap-2 px-6 py-3 text-base font-medium text-white bg-warm-600 rounded-xl hover:bg-warm-700 transition-colors"
              >
                Mode cuisine
              </Link>
            </div>
            {recipe.imageMediumUrl && (
              <div className="rd-photo">
                <img src={recipe.imageMediumUrl} alt={recipe.title} />
              </div>
            )}
          </div>
        </div>
        <div className="rd-tools">
          <AddToListButton
            recipe={{
              _id: recipe._id,
              title: recipe.title,
              servings: recipe.servings
            }}
            initialServings={servings}
          />
          <AddToCollectionButton
            recipe={{ _id: recipe._id, title: recipe.title }}
          />
          <ShareButton
            recipeId={recipe._id}
            recipeTitle={recipe.title}
            recipeDescription={recipe.description || ""}
          />
          <PrintButtons sheet={sheet} />
          <FavoriteButton
            recipeId={recipe._id}
            initialFavorited={recipe.isFavorited ?? false}
            initialCount={recipe.favoritesCount ?? 0}
          />

          <div className="rd-own">
            {(isOwner || isAdmin) && (
              <div className="flex items-center gap-2">
                <Link
                  to="/recipes/$id/edit"
                  params={{ id }}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-warm-600 hover:text-white hover:bg-warm-600 border border-warm-200 rounded-xl transition-colors"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  Modifier
                </Link>

                <button
                  type="button"
                  onClick={() => setShowDeleteDialog(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-500 hover:text-white hover:bg-red-500 border border-red-200 rounded-xl transition-colors"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 6h18" />
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                    <line x1="10" x2="10" y1="11" y2="17" />
                    <line x1="14" x2="14" y1="11" y2="17" />
                  </svg>
                  Supprimer
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="rd-body">
          <section className="rd-ing">
            <h2 className="font-display text-lg font-semibold text-gray-800 mb-3">
              Ingrédients
            </h2>
            <div className="mb-4">
              <ServingsSelector
                servings={servings}
                originalServings={originalServings}
                onChange={setChosenServings}
              />
            </div>
            <IngredientList
              ingredients={ingredients}
              onUnitChange={(index, unit) =>
                setChosenUnits((prev) => ({ ...prev, [index]: unit }))
              }
            />
          </section>
          <div className="rd-main">
            <section className="rd-steps">
              <h2 className="font-display text-lg font-semibold text-gray-800 mb-3">
                Étapes
              </h2>
              <ol className="space-y-4">
                {sortedSteps.map((step) => (
                  <li
                    key={step.order}
                    className="bg-white border border-gray-100 rounded-xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-full bg-warm-50 text-warm-700 text-sm font-semibold">
                        {step.order}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm text-gray-700">
                          {step.instruction}
                        </p>

                        <div className="flex flex-wrap gap-2 mt-2">
                          {step.duration != null && step.duration > 0 && (
                            <span className="text-xs text-gray-500">
                              {step.duration} {step.durationUnit ?? "min"}
                            </span>
                          )}
                          {step.temperature != null && step.temperature > 0 && (
                            <span className="text-xs text-gray-500">
                              {step.temperature}°{step.temperatureUnit ?? "C"}
                            </span>
                          )}
                        </div>

                        {step.note && (
                          <p className="text-xs text-gray-400 italic mt-1">
                            {step.note}
                          </p>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
            <ReviewsSection recipeId={recipe._id} isOwner={!!isOwner} />
          </div>
        </div>
        {showDeleteDialog && (
          <ConfirmDialog
            title="Supprimer la recette"
            message="Cette action est irréversible. Voulez-vous vraiment supprimer cette recette ?"
            onConfirm={handleDelete}
            onCancel={() => setShowDeleteDialog(false)}
          />
        )}
      </div>
    </>
  )
}

function ReviewsSection({
  recipeId,
  isOwner
}: {
  recipeId: string
  isOwner: boolean
}) {
  const { user } = useAuth()
  const reviewsData = useRecipeReviews(recipeId)
  const { reviews, loading, refresh } = reviewsData

  const hasUserReview = useMemo(
    () => (user ? reviews.some((r) => r.userId === user._id) : false),
    [reviews, user]
  )

  const showForm = !!user && !isOwner && !hasUserReview

  if (loading) {
    return (
      <section className="mt-10">
        <div className="text-center py-6 text-gray-500 text-sm">
          Chargement des avis...
        </div>
      </section>
    )
  }

  return (
    <section className="mt-10">
      {showForm && (
        <div className="mb-6">
          <ReviewForm recipeId={recipeId} onSuccess={refresh} />
        </div>
      )}
      <ReviewList
        recipeId={recipeId}
        reviews={reviewsData.reviews}
        total={reviewsData.total}
        hasMore={reviewsData.hasMore}
        loadingMore={reviewsData.loadingMore}
        loadMore={reviewsData.loadMore}
        refresh={refresh}
      />
    </section>
  )
}
