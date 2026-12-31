import { isWeekStart } from "./is-week-start.decorator"

describe("isWeekStart", () => {
  it("should accept a Monday", () => {
    expect(isWeekStart("2026-12-28")).toBe(true)
  })

  it.each(["2026-12-29", "2026-02-30", "28/12/2026", "", undefined, 5])(
    "should reject %p",
    (value) => {
      expect(isWeekStart(value)).toBe(false)
    }
  )
})
