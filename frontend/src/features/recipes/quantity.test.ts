import { describe, it, expect } from "vitest"
import {
  convertQuantity,
  formatQuantity,
  getConvertibleUnits,
  scaleQuantity
} from "./quantity"

describe("getConvertibleUnits", () => {
  it("should list the units of the same group", () => {
    expect(getConvertibleUnits("g")).toEqual(["g", "kg"])
    expect(getConvertibleUnits("cl")).toEqual(["ml", "cl", "l"])
    expect(getConvertibleUnits("tbsp")).toEqual(["tsp", "tbsp"])
  })

  it("should offer no alternative for units that cannot be converted", () => {
    expect(getConvertibleUnits("pcs")).toEqual(["pcs"])
    expect(getConvertibleUnits("slice")).toEqual(["slice"])
  })
})

describe("convertQuantity", () => {
  it.each([
    [500, "g", "kg", 0.5],
    [1.5, "l", "cl", 150],
    [25, "cl", "ml", 250],
    [2, "tbsp", "tsp", 6]
  ])("should convert %d %s to %s", (quantity, from, to, expected) => {
    expect(convertQuantity(quantity, from, to)).toBeCloseTo(expected)
  })

  it("should ignore a conversion between incompatible units", () => {
    expect(convertQuantity(3, "g", "ml")).toBe(3)
  })
})

describe("scaleQuantity", () => {
  it("should apply the servings ratio", () => {
    expect(scaleQuantity(200, 4, 6)).toBe(300)
  })

  it("should keep the quantity when the original servings are unknown", () => {
    expect(scaleQuantity(200, 0, 6)).toBe(200)
  })
})

describe("formatQuantity", () => {
  it.each([
    [233.33, "g", "233"],
    [23.333, "g", "23,3"],
    [2.33333, "g", "2,33"],
    [0.5, "kg", "0,5"],
    [0.004, "kg", "0,004"],
    [0.0125, "l", "0,013"]
  ])("should round %d %s to %s", (quantity, unit, expected) => {
    expect(formatQuantity(quantity, unit)).toBe(expected)
  })

  it("should use fractions for pieces and spoons", () => {
    expect(formatQuantity(0.5, "pcs")).toBe("½")
    expect(formatQuantity(1.25, "tbsp")).toBe("1 ¼")
    expect(formatQuantity(0.75, "tsp")).toBe("¾")
    expect(formatQuantity(3, "pcs")).toBe("3")
  })
})
