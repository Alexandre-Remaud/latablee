import { describe, expect, it } from "vitest"
import type { Recipe } from "@recipes/contract"
import { getBestRated, getRecipeOfTheDay } from "./selection"

const recipe = (_id: string, values: Partial<Recipe> = {}) =>
  ({ _id, title: _id, imageUrl: `${_id}.jpg`, ...values }) as Recipe

describe("getBestRated", () => {
  it("sorts by rating, then by number of reviews, without unrated recipes", () => {
    const result = getBestRated([
      recipe("a", { averageRating: 4, ratingsCount: 9 }),
      recipe("b"),
      recipe("c", { averageRating: 5, ratingsCount: 1 }),
      recipe("d", { averageRating: 5, ratingsCount: 3 })
    ])
    expect(result.map(({ _id }) => _id)).toEqual(["d", "c", "a"])
  })
})

describe("getRecipeOfTheDay", () => {
  const recipes = ["a", "b", "c"].map((id) => recipe(id))
  const on = (day: number, hour = 12) =>
    getRecipeOfTheDay(recipes, new Date(2027, 0, day, hour))?._id

  it("stays the same all day and changes the next day", () => {
    expect(on(5, 0)).toBe(on(5, 23))
    expect(on(6)).not.toBe(on(5))
  })

  it("shows every recipe in turn", () => {
    expect(new Set([on(5), on(6), on(7)]).size).toBe(3)
  })

  it("does not depend on the order of the recipes", () => {
    const date = new Date(2027, 0, 5)
    expect(getRecipeOfTheDay([...recipes].reverse(), date)?._id).toBe(
      getRecipeOfTheDay(recipes, date)?._id
    )
  })

  it("only takes well rated recipes when there are enough of them", () => {
    const rated = Array.from({ length: 14 }, (_, i) =>
      recipe(`r${i}`, { averageRating: 4.5 })
    )
    for (let day = 1; day <= 14; day++) {
      const star = getRecipeOfTheDay(
        [...recipes, ...rated],
        new Date(2027, 0, day)
      )
      expect(star?.averageRating).toBe(4.5)
    }
  })

  it("ignores recipes without a photo", () => {
    expect(getRecipeOfTheDay([recipe("a", { imageUrl: undefined })])).toBe(
      undefined
    )
  })
})
