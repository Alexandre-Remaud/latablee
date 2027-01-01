import type { RecipeFormData } from "@recipes/schema"
import type { Recipe, PaginatedRecipes } from "@recipes/contract"
import toCreateRecipePayload from "@recipes/mapper"
import { apiFetch } from "@/lib/api-client"

export type RecipeSort = "rating"

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000"

export const recipeService = {
  async createRecipe(data: RecipeFormData, isDraft = false) {
    const payload = { ...toCreateRecipePayload(data), isDraft }

    return apiFetch<Recipe>(`${API_URL}/recipes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload)
    })
  },

  async getRecipes(
    category?: string,
    search?: string,
    skip = 0,
    limit = 20,
    tags?: string[],
    sort?: RecipeSort
  ) {
    const params = new URLSearchParams()
    if (category) params.set("category", category)
    if (search) params.set("search", search)
    if (tags?.length) params.set("tags", tags.join(","))
    if (sort) params.set("sort", sort)
    params.set("skip", String(skip))
    params.set("limit", String(limit))
    return apiFetch<PaginatedRecipes>(`${API_URL}/recipes?${params}`, {
      credentials: "include"
    })
  },

  async getRecipe(id: string) {
    return apiFetch<Recipe>(`${API_URL}/recipes/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include"
    })
  },

  async updateRecipe(
    id: string,
    data: RecipeFormData,
    removeImage = false,
    isDraft = false
  ) {
    const payload = {
      ...toCreateRecipePayload(data),
      isDraft,
      ...(removeImage && {
        imageUrl: null,
        imageThumbnailUrl: null,
        imageMediumUrl: null,
        imagePublicId: null
      })
    }
    return apiFetch<Recipe>(`${API_URL}/recipes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload)
    })
  },

  async publishRecipe(id: string) {
    return apiFetch<Recipe>(`${API_URL}/recipes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ isDraft: false })
    })
  },

  async deleteRecipe(id: string) {
    return apiFetch(`${API_URL}/recipes/${id}`, {
      method: "DELETE",
      credentials: "include"
    })
  }
}
