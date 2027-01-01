import type { RecipeFormData } from "@recipes/schema"
import { recipeToFormData } from "@recipes/recipeToFormData"
import type { PhotoRecipe } from "./contract"

/** The photo of the dish, if there is one already, stays in the form. */
export function photoToFormData(
  recipe: PhotoRecipe,
  image: RecipeFormData["image"]
): RecipeFormData {
  return {
    ...recipeToFormData({
      _id: "",
      ...recipe,
      steps: recipe.steps.map((step, index) => ({ ...step, order: index + 1 }))
    }),
    image
  }
}
