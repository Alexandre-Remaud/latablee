import { useEffect, useState } from "react"
import { Link, useParams, useSearch } from "@tanstack/react-router"
import { recipeService } from "@recipes/api"
import type { Recipe } from "@recipes/contract"
import { DEFAULT_SERVINGS } from "@recipes/quantity"
import CookingSession from "./CookingSession"

export default function CookingMode() {
  const { id } = useParams({ from: "/recipes/$id_/cook" })
  const { servings } = useSearch({ from: "/recipes/$id_/cook" })
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    recipeService
      .getRecipe(id)
      .then(setRecipe)
      .catch((err) => setError(err.message))
  }, [id])

  if (!recipe) {
    return (
      <div className="max-w-5xl mx-auto text-center py-12">
        <p className={error ? "text-red-500 mb-4" : "text-gray-500"}>
          {error ?? "Chargement de la recette..."}
        </p>
        {error && (
          <Link to="/recipes" className="text-warm-600 underline">
            Retour aux recettes
          </Link>
        )}
      </div>
    )
  }

  return (
    <CookingSession
      key={recipe._id}
      recipe={recipe}
      servings={servings ?? recipe.servings ?? DEFAULT_SERVINGS}
    />
  )
}
