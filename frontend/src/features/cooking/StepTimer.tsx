import { formatRemaining, getRemaining, isDone, type Timer } from "./timer"

type Props = {
  timer: Timer
  now: number
  onStart: () => void
  onPause: () => void
  onReset: () => void
}

const BUTTON_CLASS =
  "min-h-12 px-6 rounded-xl border border-current text-lg font-medium"

export default function StepTimer({
  timer,
  now,
  onStart,
  onPause,
  onReset
}: Props) {
  const done = isDone(timer)
  const isUntouched =
    timer.endsAt === null && timer.remainingMs === timer.durationMs

  return (
    <div
      className={`flex flex-wrap items-center gap-4 rounded-2xl px-6 py-4 ${
        done ? "bg-red-600 text-white animate-pulse" : "bg-warm-600/15"
      }`}
    >
      <span
        role="timer"
        className="text-5xl sm:text-6xl font-semibold tabular-nums"
      >
        {formatRemaining(getRemaining(timer, now))}
      </span>
      {done && (
        <span role="alert" className="text-xl font-medium">
          C&apos;est prêt !
        </span>
      )}
      <div className="flex gap-3">
        {!done && (
          <button
            type="button"
            onClick={timer.endsAt === null ? onStart : onPause}
            className={BUTTON_CLASS}
          >
            {timer.endsAt === null ? "Démarrer" : "Pause"}
          </button>
        )}
        {!isUntouched && (
          <button type="button" onClick={onReset} className={BUTTON_CLASS}>
            Remettre à zéro
          </button>
        )}
      </div>
    </div>
  )
}
