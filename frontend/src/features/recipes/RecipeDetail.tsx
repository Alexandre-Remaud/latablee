import { useEffect, useMemo, useState } from "react"
import { Link, useParams, useNavigate } from "@tanstack/react-router"
import toast from "react-hot-toast"
import { recipeService } from "@recipes/api"
import { DEFAULT_SERVINGS } from "@recipes/quantity"
import {
  adjustIngredients,
  adjustStepIngredients
} from "@recipes/adjustedIngredients"
import IngredientList from "@recipes/IngredientList"
import ServingsSelector from "@recipes/ServingsSelector"
import DraftBanner from "@recipes/DraftBanner"
import RecipeAuthor from "@recipes/RecipeAuthor"
import StepAmounts from "@recipes/StepAmounts"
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
import { usePageTitle } from "@/lib/usePageTitle"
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
  usePageTitle(recipe?.title)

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
  const adjustments = { servings, originalServings, chosenUnits }
  const ingredients = adjustIngredients(recipe.ingredients, adjustments)
  const sheet = toRecipeSheet(recipe, adjustments)
  const sortedSteps = [...recipe.steps].sort((a, b) => a.order - b.order)

  return (
    <>
      <PrintableRecipe sheet={sheet} />
      <div className="rd max-w-5xl mx-auto print:hidden">
        {recipe.isDraft && (
          <DraftBanner
            recipeId={recipe._id}
            onPublished={(published) => setRecipe({ ...recipe, ...published })}
          />
        )}
        <div className="bleed">
          <div
            className="rd-hero"
            data-photo={recipe.imageMediumUrl ? "" : undefined}
          >
            <div className="rd-head">
              <Link
                {...(recipe.isDraft
                  ? { to: "/profile", search: { tab: "drafts" } }
                  : { to: "/recipes" })}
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
                {recipe.isDraft
                  ? "Retour aux brouillons"
                  : "Retour aux recettes"}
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
                {!recipe.isDraft && (
                  <div>
                    <dt>Avis</dt>
                    <dd>
                      <ReviewSummary
                        averageRating={recipe.averageRating ?? 0}
                        ratingsCount={recipe.ratingsCount ?? 0}
                      />
                    </dd>
                  </div>
                )}
              </dl>
              <RecipeBadges
                recipe={{ ...recipe, cookTime: undefined }}
                onTagClick={handleTagClick}
              />
              <div className="rd-actions">
                {recipe.steps.length > 0 && (
                  <Link
                    to="/recipes/$id/cook"
                    params={{ id }}
                    search={servings !== originalServings ? { servings } : {}}
                    className="rd-cook inline-flex items-center gap-2 px-6 py-3 text-base font-medium text-white bg-warm-600 rounded-xl hover:bg-warm-700 transition-colors"
                  >
                    Mode cuisine
                  </Link>
                )}
                <details className="more-menu">
                  <summary className="select-field">Plus</summary>
                  <div
                    onClick={(e) =>
                      ((
                        e.currentTarget.parentElement as HTMLDetailsElement
                      ).open = false)
                    }
                  >
                    <PrintButtons sheet={sheet} />
                    {(isOwner || isAdmin) && (
                      <>
                        <Link to="/recipes/$id/edit" params={{ id }}>
                          Modifier la recette
                        </Link>
                        <button
                          type="button"
                          className="danger"
                          onClick={() => setShowDeleteDialog(true)}
                        >
                          Supprimer la recette
                        </button>
                      </>
                    )}
                  </div>
                </details>
              </div>
            </div>
            {recipe.imageMediumUrl && (
              <div className="rd-photo">
                <picture>
                  {/* The medium photo is blurry across a large screen */}
                  {recipe.imageUrl && (
                    <source
                      media="(min-width: 900px)"
                      srcSet={recipe.imageUrl}
                    />
                  )}
                  <img src={recipe.imageMediumUrl} alt={recipe.title} />
                </picture>
              </div>
            )}
          </div>
        </div>
        {!recipe.isDraft && (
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
            <FavoriteButton
              recipeId={recipe._id}
              initialFavorited={recipe.isFavorited ?? false}
              initialCount={recipe.favoritesCount ?? 0}
            />
          </div>
        )}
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
                        <StepAmounts
                          amounts={adjustStepIngredients(
                            step,
                            recipe.ingredients,
                            adjustments
                          )}
                        />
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
            {!recipe.isDraft && (
              <ReviewsSection recipeId={recipe._id} isOwner={!!isOwner} />
            )}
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
