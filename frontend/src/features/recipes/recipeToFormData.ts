import type { Recipe } from "@recipes/contract"
import type { RecipeFormData } from "@recipes/schema"
import { createIngredient } from "@recipes/factories/ingredient.factory"
import { createStep } from "@recipes/factories/step.factory"

// A draft may have no ingredient or no step yet: the form starts with an empty one
const orEmptyRow = <T>(rows: T[], createRow: () => T) =>
  rows.length ? rows : [createRow()]

export function recipeToFormData(recipe: Recipe): RecipeFormData {
  const ingredients = recipe.ingredients.map((ing) => ({
    id: crypto.randomUUID(),
    name: ing.name,
    quantity: ing.quantity,
    unit: ing.unit
  }))

  return {
    title: recipe.title,
    description: recipe.description ?? "",
    image: recipe.imagePublicId
      ? {
          originalUrl: recipe.imageUrl!,
          thumbnailUrl: recipe.imageThumbnailUrl!,
          mediumUrl: recipe.imageMediumUrl!,
          publicId: recipe.imagePublicId
        }
      : null,
    category: (recipe.category as RecipeFormData["category"]) ?? "main_course",
    servings: recipe.servings ?? 1,
    prepTime: recipe.prepTime ?? 0,
    difficulty: recipe.difficulty ?? "easy",
    ingredients: orEmptyRow<RecipeFormData["ingredients"][number]>(
      ingredients,
      createIngredient
    ),
    steps: orEmptyRow<RecipeFormData["steps"][number]>(
      recipe.steps.map((step) => ({
        id: crypto.randomUUID(),
        order: step.order,
        instruction: step.instruction,
        ...(step.duration != null && { duration: step.duration }),
        ...(step.durationUnit && { durationUnit: step.durationUnit }),
        ...(step.temperature != null && { temperature: step.temperature }),
        ...(step.temperatureUnit && { temperatureUnit: step.temperatureUnit }),
        ...(step.note && { note: step.note }),
        ...(step.ingredients?.length && {
          ingredients: step.ingredients
            .filter(({ ingredient }) => ingredients[ingredient])
            .map(({ ingredient, quantity }) => ({
              ingredientId: ingredients[ingredient].id,
              quantity
            }))
        })
      })),
      createStep
    ),
    tags: recipe.tags ?? []
  }
}
