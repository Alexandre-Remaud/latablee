import { describe, it, expect } from "vitest"
import { toRecipeSheet } from "./recipeSheet"
import type { Recipe } from "@recipes/contract"

const recipe: Recipe = {
  _id: "1",
  title: "Tarte",
  description: "Bonne",
  ingredients: [{ name: "Pommes", quantity: 4, unit: "pcs" }],
  steps: [
    {
      order: 2,
      instruction: "Cuire",
      duration: 30,
      temperature: 180,
      ingredients: [{ ingredient: 0, quantity: 3 }]
    },
    { order: 1, instruction: "Éplucher" }
  ],
  prepTime: 20,
  cookTime: 30,
  servings: 4,
  difficulty: "easy"
}

describe("toRecipeSheet", () => {
  it("should use the adjusted servings and sort the steps", () => {
    const sheet = toRecipeSheet(recipe, { servings: 8, originalServings: 4 })

    expect(sheet.ingredients).toEqual(["8 pièce(s) — Pommes"])
    expect(sheet.facts).toEqual([
      "Préparation : 20 min",
      "Cuisson : 30 min",
      "8 portions",
      "Difficulté : facile"
    ])
    expect(sheet.steps).toEqual([
      {
        instruction: "Éplucher",
        ingredients: "",
        details: "",
        note: undefined
      },
      {
        instruction: "Cuire",
        ingredients: "6 Pommes",
        details: "30 min · 180°C",
        note: undefined
      }
    ])
  })
})
