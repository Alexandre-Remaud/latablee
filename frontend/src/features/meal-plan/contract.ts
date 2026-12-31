export type MealSlot = "breakfast" | "lunch" | "dinner"

export type Meal = {
  // 0 = Monday, 6 = Sunday
  day: number
  slot: MealSlot
  recipeId: string
  servings: number
  recipe: { _id: string; title: string; imageThumbnailUrl?: string }
}

export type MealPlan = {
  // Monday, as YYYY-MM-DD
  weekStart: string
  meals: Meal[]
}
