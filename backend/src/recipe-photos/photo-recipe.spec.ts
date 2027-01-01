import { toFormValues, type PhotoRecipe } from "./photo-recipe"

const recipe: PhotoRecipe = {
  title: " Gâteau au yaourt ",
  description: "Un gâteau simple.",
  category: "dessert",
  difficulty: "easy",
  servings: null,
  prepTime: 10,
  ingredients: [{ name: "Farine", quantity: 250, unit: "g" }],
  steps: [
    {
      instruction: "Cuire.",
      durationMinutes: 35,
      temperatureCelsius: 180,
      note: null
    }
  ],
  tags: ["Goûter", "goûter", "x"],
  toCheck: ["Le poids de farine est taché.", " "]
}

describe("toFormValues", () => {
  it("should give the values of the form, without what is not written", () => {
    expect(toFormValues(recipe)).toEqual({
      title: "Gâteau au yaourt",
      description: "Un gâteau simple.",
      category: "dessert",
      difficulty: "easy",
      prepTime: 10,
      ingredients: [{ name: "Farine", quantity: 250, unit: "g" }],
      steps: [
        {
          instruction: "Cuire.",
          duration: 35,
          durationUnit: "min",
          temperature: 180,
          temperatureUnit: "C"
        }
      ],
      tags: ["goûter"],
      toCheck: [
        "Le nombre de personnes n'est pas écrit sur la photo.",
        "Le poids de farine est taché."
      ]
    })
  })

  it("should stay within the limits of a recipe", () => {
    const values = toFormValues({
      ...recipe,
      title: "a".repeat(200),
      servings: 250,
      ingredients: [
        { name: " ", quantity: 1, unit: "g" },
        { name: "Sel", quantity: -1, unit: "pinch" }
      ]
    })

    expect(values?.title).toHaveLength(150)
    expect(values?.servings).toBe(100)
    expect(values?.ingredients).toEqual([
      { name: "Sel", quantity: 0, unit: "pinch" }
    ])
  })

  it("should give nothing for a photo without a recipe", () => {
    expect(
      toFormValues({ ...recipe, title: "", ingredients: [], steps: [] })
    ).toBeNull()
  })
})
