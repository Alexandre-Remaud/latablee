import { apiFetch } from "@/lib/api-client"
import type { ShoppingList } from "@/features/shopping-lists/contract"
import type { MealPlan } from "./contract"

const BASE = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/meal-plans`
const JSON_HEADERS = { "Content-Type": "application/json" }

export const mealPlanApi = {
  getWeek(weekStart: string) {
    return apiFetch<MealPlan>(`${BASE}?weekStart=${weekStart}`, {
      credentials: "include"
    })
  },

  save({ weekStart, meals }: MealPlan) {
    return apiFetch<MealPlan>(BASE, {
      method: "PUT",
      headers: JSON_HEADERS,
      credentials: "include",
      body: JSON.stringify({
        weekStart,
        meals: meals.map(({ day, slot, recipeId, servings }) => ({
          day,
          slot,
          recipeId,
          servings
        }))
      })
    })
  },

  createShoppingList(weekStart: string) {
    return apiFetch<ShoppingList>(`${BASE}/shopping-list`, {
      method: "POST",
      headers: JSON_HEADERS,
      credentials: "include",
      body: JSON.stringify({ weekStart })
    })
  }
}
