import { describe, it, expect } from "vitest"
import { adjustIngredients } from "./adjustedIngredients"

const ingredients = [
  { name: "Farine", quantity: 500, unit: "g" },
  { name: "Œufs", quantity: 3, unit: "pcs" }
]

describe("adjustIngredients", () => {
  it("should keep the original amounts by default", () => {
    const result = adjustIngredients(ingredients, {
      servings: 2,
      originalServings: 2
    })
    expect(result.map((i) => i.amount)).toEqual(["500 g", "3 pièce(s)"])
  })

  it("should combine servings and chosen units", () => {
    const [flour, eggs] = adjustIngredients(ingredients, {
      servings: 3,
      originalServings: 2,
      chosenUnits: { 0: "kg" }
    })
    expect(flour).toMatchObject({ unit: "kg", amount: "0,75 kg" })
    expect(flour.alternatives.map((a) => a.amount)).toEqual([
      "750 g",
      "0,75 kg"
    ])
    expect(eggs.amount).toBe("4 ½ pièce(s)")
    expect(eggs.alternatives).toHaveLength(1)
  })
})
