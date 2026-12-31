import { describe, it, expect } from "vitest"
import {
  createTimer,
  formatRemaining,
  getRemaining,
  getStepDurationMs,
  hasJustEnded,
  isDone,
  pauseTimer,
  startTimer
} from "./timer"

describe("timer", () => {
  it("should count down only while running", () => {
    const running = startTimer(createTimer(60_000), 1_000)
    expect(getRemaining(running, 11_000)).toBe(50_000)

    const paused = pauseTimer(running, 11_000)
    expect(getRemaining(paused, 99_000)).toBe(50_000)
    expect(getRemaining(startTimer(paused, 100_000), 101_000)).toBe(49_000)
  })

  it("should end once and not restart until it is reset", () => {
    const running = startTimer(createTimer(5_000), 0)
    expect(hasJustEnded(running, 4_999)).toBe(false)
    expect(hasJustEnded(running, 5_000)).toBe(true)

    const done = pauseTimer(running, 6_000)
    expect(isDone(done)).toBe(true)
    expect(startTimer(done, 7_000)).toBe(done)
  })
})

describe("getStepDurationMs", () => {
  it("should default to minutes and support seconds", () => {
    expect(getStepDurationMs({ duration: 2 })).toBe(120_000)
    expect(getStepDurationMs({ duration: 30, durationUnit: "sec" })).toBe(
      30_000
    )
    expect(getStepDurationMs({})).toBe(0)
  })
})

describe("formatRemaining", () => {
  it.each([
    [330_000, "05:30"],
    [400, "00:01"],
    [0, "00:00"],
    [7_200_000, "2:00:00"]
  ])("should format %d ms as %s", (ms, expected) => {
    expect(formatRemaining(ms)).toBe(expected)
  })
})
