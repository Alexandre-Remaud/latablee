import type { UseFormReturn } from "react-hook-form"
import type { RecipeFormData, StepIngredientData } from "@recipes/schema"

const round = (quantity: number) => Math.round(quantity * 1000) / 1000

/** The total of an ingredient linked to steps is the sum of their quantities. */
export function useStepIngredients({
  getValues,
  setValue
}: UseFormReturn<RecipeFormData>) {
  function updateTotals(ids: string[]) {
    const uses = getValues("steps").flatMap((step) => step.ingredients ?? [])
    getValues("ingredients").forEach(({ id }, index) => {
      if (!ids.includes(id)) return
      const quantities = uses.filter(({ ingredientId }) => ingredientId === id)
      // Without any link left, the last total stays
      if (quantities.length === 0) return
      setValue(
        `ingredients.${index}.quantity`,
        round(quantities.reduce((sum, use) => sum + (use.quantity || 0), 0)),
        { shouldDirty: true }
      )
    })
  }

  function setStepIngredients(step: number, links: StepIngredientData[]) {
    const before = getValues(`steps.${step}.ingredients`) ?? []
    setValue(`steps.${step}.ingredients`, links, { shouldDirty: true })
    updateTotals([...before, ...links].map(({ ingredientId }) => ingredientId))
  }

  function unlinkIngredient(id: string) {
    getValues("steps").forEach((step, index) => {
      if (!step.ingredients?.some((link) => link.ingredientId === id)) return
      setValue(
        `steps.${index}.ingredients`,
        step.ingredients.filter((link) => link.ingredientId !== id),
        { shouldDirty: true }
      )
    })
  }

  return { setStepIngredients, unlinkIngredient }
}
