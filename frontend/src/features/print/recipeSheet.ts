import { DIFFICULTY_LABELS } from "@recipes/constants/labels"
import {
  adjustIngredients,
  adjustStepIngredients,
  type Adjustments
} from "@recipes/adjustedIngredients"
import type { Recipe } from "@recipes/contract"

type Step = Recipe["steps"][number]

export type RecipeSheet = {
  title: string
  description: string
  imageUrl?: string
  facts: string[]
  ingredients: string[]
  steps: {
    instruction: string
    ingredients: string
    details: string
    note?: string
  }[]
}

function getStepDetails({
  duration,
  durationUnit,
  temperature,
  temperatureUnit
}: Step) {
  return [
    duration ? `${duration} ${durationUnit ?? "min"}` : null,
    temperature ? `${temperature}°${temperatureUnit ?? "C"}` : null
  ]
    .filter(Boolean)
    .join(" · ")
}

// Content shared by the printed page and the PDF
export function toRecipeSheet(
  recipe: Recipe,
  adjustments: Adjustments
): RecipeSheet {
  const { servings } = adjustments
  const facts = [
    recipe.prepTime ? `Préparation : ${recipe.prepTime} min` : null,
    recipe.cookTime ? `Cuisson : ${recipe.cookTime} min` : null,
    `${servings} portion${servings > 1 ? "s" : ""}`,
    recipe.difficulty
      ? `Difficulté : ${DIFFICULTY_LABELS[recipe.difficulty].toLowerCase()}`
      : null
  ]

  return {
    title: recipe.title,
    description: recipe.description,
    imageUrl: recipe.imageMediumUrl ?? recipe.imageUrl,
    facts: facts.filter((fact) => fact !== null),
    ingredients: adjustIngredients(recipe.ingredients, adjustments).map(
      ({ amount, name }) => `${amount} — ${name}`
    ),
    steps: [...recipe.steps]
      .sort((a, b) => a.order - b.order)
      .map((step) => ({
        instruction: step.instruction,
        ingredients: adjustStepIngredients(
          step,
          recipe.ingredients,
          adjustments
        )
          .map(({ name, amount }) => (amount ? `${amount} ${name}` : name))
          .join(" · "),
        details: getStepDetails(step),
        note: step.note
      }))
  }
}
