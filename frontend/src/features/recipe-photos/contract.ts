import type { CreateRecipeContract } from "@recipes/contract"
import type { RecipeFormData } from "@recipes/schema"

/** `servings` and `prepTime` are left out when the photo does not give them. */
export type PhotoRecipe = Pick<
  CreateRecipeContract,
  "title" | "description" | "servings" | "ingredients"
> & {
  category: RecipeFormData["category"]
  difficulty: RecipeFormData["difficulty"]
  prepTime?: number
  steps: Omit<CreateRecipeContract["steps"][number], "order">[]
  tags: string[]
  /** What the AI could not read for sure, in sentences. */
  toCheck: string[]
}
