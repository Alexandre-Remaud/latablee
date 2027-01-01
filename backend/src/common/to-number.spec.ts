import { toNumber } from "./to-number"

describe("toNumber", () => {
  it.each([
    ["12", 12],
    ["0", 0],
    ["abc", 20],
    ["", 20],
    [undefined, 20]
  ])("reads %p as %p", (value, expected) => {
    expect(toNumber(value, 20)).toBe(expected)
  })
})
