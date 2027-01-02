import { describe, it, expect } from "vitest"
import { buildRecipePdf, getPdfFileName, toPdfText } from "./recipePdf"
import type { RecipeSheet } from "./recipeSheet"

const sheet: RecipeSheet = {
  title: "Bœuf bourguignon",
  description: "Un classique.",
  facts: ["4 portions"],
  ingredients: ["1 kg — Bœuf", "75 cl — Vin rouge", "3 pièce(s) — Carottes"],
  steps: [
    {
      instruction: "Faire revenir.",
      ingredients: "",
      details: "10 min",
      note: "À feu vif"
    }
  ]
}

describe("getPdfFileName", () => {
  it("should build a slug from the title", () => {
    expect(getPdfFileName("Bœuf à l'Échalote !")).toBe(
      "recette-boeuf-a-l-echalote.pdf"
    )
    expect(getPdfFileName("寿司")).toBe("recette.pdf")
  })
})

describe("toPdfText", () => {
  it("should keep French characters and drop what the font cannot draw", () => {
    expect(toPdfText("1\u202F500 g d’œufs ½ 🍳")).toBe("1 500 g d’œufs ½ ")
  })
})

describe("buildRecipePdf", () => {
  it("should fit a short recipe on one page", () => {
    expect(buildRecipePdf(sheet).getNumberOfPages()).toBe(1)
  })

  it("should add pages for a long recipe", () => {
    const steps = Array.from({ length: 40 }, () => ({
      instruction: "Mélanger longuement la préparation. ".repeat(6),
      ingredients: "",
      details: ""
    }))
    expect(
      buildRecipePdf({ ...sheet, steps }).getNumberOfPages()
    ).toBeGreaterThan(2)
  })
})
