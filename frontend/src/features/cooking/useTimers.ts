import { useEffect, useState } from "react"
import { ringAlarm } from "./alarm"
import {
  createTimer,
  hasJustEnded,
  pauseTimer,
  startTimer,
  type Timer
} from "./timer"

const TICK_MS = 250

// One timer per step, so that several can run at the same time
export function useTimers() {
  const [timers, setTimers] = useState<Record<number, Timer>>({})
  const [now, setNow] = useState(() => Date.now())
  const isRunning = Object.values(timers).some((t) => t.endsAt !== null)

  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      const current = Date.now()
      setNow(current)

      const ended = Object.entries(timers).filter(([, timer]) =>
        hasJustEnded(timer, current)
      )
      if (ended.length === 0) return
      ringAlarm()
      setTimers((prev) => ({
        ...prev,
        ...Object.fromEntries(
          ended.map(([step, timer]) => [step, pauseTimer(timer, current)])
        )
      }))
    }, TICK_MS)
    return () => clearInterval(interval)
  }, [isRunning, timers])

  function update(step: number, change: (timer: Timer, at: number) => Timer) {
    const current = Date.now()
    setNow(current)
    setTimers((prev) =>
      prev[step] ? { ...prev, [step]: change(prev[step], current) } : prev
    )
  }

  return {
    timers,
    now,
    // Starts the timer the first time a step is opened, never again after that
    startOnce(step: number, durationMs: number) {
      const current = Date.now()
      setNow(current)
      setTimers((prev) =>
        prev[step] || durationMs <= 0
          ? prev
          : { ...prev, [step]: startTimer(createTimer(durationMs), current) }
      )
    },
    start: (step: number) => update(step, startTimer),
    pause: (step: number) => update(step, pauseTimer),
    reset: (step: number) =>
      update(step, (timer) => createTimer(timer.durationMs))
  }
}
