import { useEffect, useState } from "react"
import { Link } from "@tanstack/react-router"
import { recipeService } from "@recipes/api"
import type { Recipe } from "@recipes/contract"
import { getTotalMinutes } from "@recipes/duration"
import RecipeFacts from "@recipes/RecipeFacts"
import { useAuth } from "@/features/auth/hooks"
import CategoryRail from "@/features/home/CategoryRail"
import RecipeRow from "@/features/home/RecipeRow"
import { getBestRated, getRecipeOfTheDay } from "@/features/home/selection"

const PAGE_SIZE = 100
const QUICK_MINUTES = 30

/** The latest recipes, plus the best rated ones when they don't all fit. */
async function loadRecipes() {
  const latest = await recipeService.getRecipes(
    undefined,
    undefined,
    0,
    PAGE_SIZE
  )
  if (latest.total <= PAGE_SIZE) return latest.data

  const best = await recipeService.getRecipes(
    undefined,
    undefined,
    0,
    PAGE_SIZE,
    undefined,
    "rating"
  )
  const known = new Set(latest.data.map(({ _id }) => _id))
  return [...latest.data, ...best.data.filter(({ _id }) => !known.has(_id))]
}

function RecipeOfTheDay({ recipe }: { recipe: Recipe }) {
  return (
    <section className="bill" aria-label="Recette du jour">
      <img src={recipe.imageUrl} alt="" />
      <div>
        <p className="bill-day">Recette du jour</p>
        <h1>{recipe.title}</h1>
        <p className="line-clamp-3">{recipe.description}</p>
        <RecipeFacts recipe={recipe} />
        <nav aria-label="Recette du jour">
          <Link to="/recipes/$id" params={{ id: recipe._id }} className="go">
            Voir la recette
          </Link>
          <Link to="/recipes/$id/cook" params={{ id: recipe._id }}>
            Cuisiner maintenant
          </Link>
        </nav>
      </div>
    </section>
  )
}

export default function Home() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    loadRecipes()
      .then(setRecipes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading || error) {
    return (
      <div
        className={`max-w-5xl mx-auto text-center py-12 ${error ? "text-red-500" : "text-gray-500"}`}
      >
        {error ?? "Chargement des recettes..."}
      </div>
    )
  }

  if (!recipes.length) {
    return (
      <div className="max-w-5xl mx-auto text-center py-16">
        <h1 className="text-4xl mb-4">La tablée est prête</h1>
        <p className="text-gray-500 mb-6">Aucune recette pour le moment.</p>
        {user && (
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

  const star = getRecipeOfTheDay(recipes)
  const ofCategory = (category: string) =>
    recipes.filter((recipe) => recipe.category === category)
  const quick = recipes.filter((recipe) => {
    const minutes = getTotalMinutes(recipe)
    return minutes > 0 && minutes <= QUICK_MINUTES
  })

  return (
    <div className="bleed cinema">
      {star ? (
        <RecipeOfTheDay recipe={star} />
      ) : (
        <h1 className="sr-only">La tablée</h1>
      )}
      <CategoryRail recipes={recipes} />
      <div className="rows">
        <RecipeRow
          title="Les mieux notées"
          recipes={getBestRated(recipes).filter((recipe) => recipe !== star)}
        />
        <RecipeRow title="Dernières recettes" tall recipes={recipes} />
        <RecipeRow title="Prêt en 30 minutes" recipes={quick} />
        <RecipeRow
          title="Plats"
          category="main_course"
          tall
          recipes={ofCategory("main_course")}
        />
        <RecipeRow
          title="Entrées"
          category="starter"
          recipes={ofCategory("starter")}
        />
        <RecipeRow
          title="Desserts"
          category="dessert"
          tall
          recipes={ofCategory("dessert")}
        />
        <RecipeRow
          title="Boissons"
          category="beverage"
          recipes={ofCategory("beverage")}
        />
      </div>
    </div>
  )
}
