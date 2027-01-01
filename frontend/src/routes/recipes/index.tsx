import { createFileRoute } from "@tanstack/react-router"
import type { RecipeSort } from "@recipes/api"
import Recipes from "@recipes/Recipes"

type RecipesSearch = {
  category?: string
  search?: string
  tags?: string
  sort?: RecipeSort
}

export const Route = createFileRoute("/recipes/")({
  validateSearch: (search: Record<string, unknown>): RecipesSearch => ({
    category: typeof search.category === "string" ? search.category : undefined,
    search: typeof search.search === "string" ? search.search : undefined,
    tags: typeof search.tags === "string" ? search.tags : undefined,
    sort: search.sort === "rating" ? "rating" : undefined
  }),
  component: Recipes
})
