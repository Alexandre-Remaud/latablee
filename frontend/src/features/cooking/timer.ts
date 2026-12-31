export type Timer = {
  durationMs: number
  remainingMs: number
  // Set while the timer is running
  endsAt: number | null
}

export function createTimer(durationMs: number): Timer {
  return { durationMs, remainingMs: durationMs, endsAt: null }
}

export function getRemaining(timer: Timer, now: number) {
  return timer.endsAt === null
    ? timer.remainingMs
    : Math.max(0, timer.endsAt - now)
}

export function isDone(timer: Timer) {
  return timer.endsAt === null && timer.remainingMs === 0
}

export function startTimer(timer: Timer, now: number): Timer {
  if (timer.endsAt !== null || isDone(timer)) return timer
  return { ...timer, endsAt: now + timer.remainingMs }
}

export function pauseTimer(timer: Timer, now: number): Timer {
  return { ...timer, remainingMs: getRemaining(timer, now), endsAt: null }
}

export function hasJustEnded(timer: Timer, now: number) {
  return timer.endsAt !== null && timer.endsAt <= now
}

export function getStepDurationMs(step: {
  duration?: number
  durationUnit?: "min" | "sec"
}) {
  return (step.duration ?? 0) * (step.durationUnit === "sec" ? 1 : 60) * 1000
}

export function formatRemaining(ms: number) {
  const total = Math.ceil(ms / 1000)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const pad = (value: number) => String(value).padStart(2, "0")
  const minutesAndSeconds = `${pad(minutes)}:${pad(total % 60)}`
  return hours > 0 ? `${hours}:${minutesAndSeconds}` : minutesAndSeconds
}
