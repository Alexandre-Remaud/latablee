import { describe, it, expect } from "vitest"
import { addDays, getDayIndex, getWeekStart, parseWeek, toIsoDay } from "./week"

describe("week", () => {
  it("should find the Monday of a week, across a year change", () => {
    expect(getWeekStart("2027-01-03")).toBe("2026-12-28")
    expect(getWeekStart("2026-12-28")).toBe("2026-12-28")
    expect(getDayIndex("2027-01-03")).toBe(6)
  })

  it("should not shift days on a clock change", () => {
    expect(addDays("2026-03-23", 7)).toBe("2026-03-30")
    expect(addDays("2026-10-19", 7)).toBe("2026-10-26")
  })

  it("should use the local day of the reader", () => {
    expect(toIsoDay(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31")
  })

  it("should ignore an invalid week in the URL", () => {
    expect(parseWeek("2026-12-31")).toBe("2026-12-28")
    expect(parseWeek("2026-13-45")).toBeUndefined()
    expect(parseWeek(12)).toBeUndefined()
  })
})
