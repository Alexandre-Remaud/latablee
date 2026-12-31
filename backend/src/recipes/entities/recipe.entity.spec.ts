import { computeCookTime } from "./recipe.entity"

describe("computeCookTime", () => {
  it("should convert seconds and round the total up to the minute", () => {
    expect(
      computeCookTime([
        { duration: 10, durationUnit: "min" },
        { duration: 30, durationUnit: "sec" }
      ])
    ).toBe(11)
  })

  it("should count a duration without unit in minutes", () => {
    expect(computeCookTime([{ duration: 5 }, {}])).toBe(5)
  })
})
