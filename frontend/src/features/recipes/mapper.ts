import type { CreateRecipeContract } from "@recipes/contract"
import type { RecipeFormData } from "@recipes/schema"

// A draft keeps what is filled in: the empty rows of the form are left out
export function toDraft(formData: RecipeFormData): RecipeFormData {
  return {
    ...formData,
    ingredients: formData.ingredients
      .filter((i) => i.name.trim())
      .map((i) => ({ ...i, quantity: i.quantity || 0 })),
    steps: formData.steps
      .filter((s) => s.instruction.trim())
      .map((s) => ({
        ...s,
        ingredients: s.ingredients?.map((i) => ({
          ...i,
          quantity: i.quantity || 0
        }))
      }))
  }
}

function toCreateRecipePayload(formData: RecipeFormData): CreateRecipeContract {
  const ingredientIds = formData.ingredients.map(({ id }) => id)

  return {
    title: formData.title.trim(),
    description: formData.description.trim(),

    ingredients: formData.ingredients.map((i) => ({
      name: i.name.trim(),
      quantity: i.quantity,
      unit: i.unit
    })),

    steps: formData.steps.map((s, index) => ({
      order: index + 1,
      instruction: s.instruction.trim(),

      ...(s.duration != undefined && { duration: s.duration }),
      ...(s.durationUnit &&
        s.duration != undefined && { durationUnit: s.durationUnit }),
      ...(s.temperature != undefined && { temperature: s.temperature }),
      ...(s.temperatureUnit &&
        s.temperature != undefined && { temperatureUnit: s.temperatureUnit }),
      ...(s.note?.trim() && { note: s.note.trim() }),
      ...(s.ingredients?.length && {
        ingredients: s.ingredients
          .map(({ ingredientId, quantity }) => ({
            ingredient: ingredientIds.indexOf(ingredientId),
            quantity
          }))
          .filter(({ ingredient }) => ingredient >= 0)
      })
    })),

    ...(formData.image && {
      imageUrl: formData.image.originalUrl,
      imageThumbnailUrl: formData.image.thumbnailUrl,
      imageMediumUrl: formData.image.mediumUrl,
      imagePublicId: formData.image.publicId
    }),

    ...(formData.servings && { servings: formData.servings }),
    ...(formData.difficulty && { difficulty: formData.difficulty }),
    ...(formData.category?.length && { category: formData.category }),
    ...(formData.prepTime && { prepTime: formData.prepTime }),
    tags: formData.tags ?? []
  }
}

export default toCreateRecipePayload
