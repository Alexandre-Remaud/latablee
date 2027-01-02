import { useEffect, useState, type ReactNode, type TouchEvent } from "react"
import { Link } from "@tanstack/react-router"
import type { Recipe } from "@recipes/contract"
import {
  adjustIngredients,
  adjustStepIngredients
} from "@recipes/adjustedIngredients"
import { DEFAULT_SERVINGS } from "@recipes/quantity"
import { unlockAlarm } from "./alarm"
import StepTimer from "./StepTimer"
import {
  createTimer,
  formatRemaining,
  getRemaining,
  getStepDurationMs,
  isDone
} from "./timer"
import { useTimers } from "./useTimers"
import { useWakeLock } from "./useWakeLock"

type Props = { recipe: Recipe; servings: number }

const INTRO = -1
const SWIPE_MIN_DISTANCE = 60
const NAV_BUTTON_CLASS =
  "min-h-16 flex-1 rounded-2xl text-xl font-semibold transition-colors disabled:opacity-30"
const TOOL_BUTTON_CLASS =
  "min-h-12 min-w-12 px-4 inline-flex items-center justify-center rounded-xl border border-current/30 text-base font-medium"

function getInstructionSize(instruction: string) {
  if (instruction.length < 120) return "text-3xl sm:text-5xl"
  if (instruction.length < 300) return "text-2xl sm:text-4xl"
  return "text-2xl"
}

function enterFullscreen() {
  // Not available on iPhone, and the reader can refuse it
  document.documentElement.requestFullscreen?.().catch(() => {})
}

export default function CookingSession({ recipe, servings }: Props) {
  const steps = [...recipe.steps].sort((a, b) => a.order - b.order)
  const adjustments = {
    servings,
    originalServings: recipe.servings ?? DEFAULT_SERVINGS
  }
  const ingredients = adjustIngredients(recipe.ingredients, adjustments)
  const [index, setIndex] = useState(INTRO)
  const [showIngredients, setShowIngredients] = useState(false)
  const [isDark, setIsDark] = useState(false)
  const [touchStart, setTouchStart] = useState<{ x: number; y: number }>()
  const { timers, now, start, pause, reset } = useTimers()
  const isScreenKeptOn = useWakeLock()

  const step = steps[index]
  const isFinished = index === steps.length
  const totalMinutes = (recipe.prepTime ?? 0) + (recipe.cookTime ?? 0)
  const otherTimers = Object.entries(timers)
    .map(([key, timer]) => ({ stepIndex: Number(key), timer }))
    .filter(
      ({ stepIndex, timer }) =>
        stepIndex !== index && (timer.endsAt !== null || isDone(timer))
    )

  function goTo(next: number) {
    if (next < INTRO || next > steps.length) return
    setIndex(next)
  }

  function begin() {
    unlockAlarm()
    enterFullscreen()
    goTo(0)
  }

  useEffect(() => {
    return () => {
      if (document.fullscreenElement) void document.exitFullscreen()
    }
  }, [])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (index === INTRO) return
      if (e.key === "ArrowRight") goTo(index + 1)
      if (e.key === "ArrowLeft") goTo(index - 1)
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  })

  function handleTouchEnd(e: TouchEvent) {
    if (!touchStart || index === INTRO) return
    const dx = e.changedTouches[0].clientX - touchStart.x
    const dy = e.changedTouches[0].clientY - touchStart.y
    if (Math.abs(dx) < SWIPE_MIN_DISTANCE || Math.abs(dx) < Math.abs(dy)) return
    goTo(dx < 0 ? index + 1 : index - 1)
  }

  function renderIntro(): ReactNode {
    return (
      <div className="m-auto text-center space-y-6">
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          {recipe.title}
        </h1>
        <p className="text-xl opacity-80">
          {steps.length} étape{steps.length > 1 ? "s" : ""}
          {totalMinutes > 0 && ` · ${totalMinutes} min`} · {servings} portion
          {servings > 1 ? "s" : ""}
        </p>
        <button
          type="button"
          onClick={begin}
          className="min-h-16 px-12 text-2xl font-semibold text-white bg-warm-600 hover:bg-warm-700 rounded-2xl transition-colors"
        >
          Commencer
        </button>
        {!isScreenKeptOn && (
          <p className="text-base opacity-70 max-w-md mx-auto">
            Ce navigateur ne peut pas garder l&apos;écran allumé. Pensez à
            désactiver la mise en veille de votre appareil.
          </p>
        )}
      </div>
    )
  }

  function renderStep(): ReactNode {
    const durationMs = getStepDurationMs(step)
    const amounts = adjustStepIngredients(step, recipe.ingredients, adjustments)
    return (
      <div className="my-auto space-y-4 sm:space-y-6 max-w-4xl mx-auto w-full">
        <p className="text-xl font-medium opacity-70">
          Étape {index + 1}/{steps.length}
          {step.temperature
            ? ` · ${step.temperature}°${step.temperatureUnit ?? "C"}`
            : ""}
        </p>
        {amounts.length > 0 && (
          <ul
            aria-label="Ingrédients de l'étape"
            className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2 sm:gap-3"
          >
            {amounts.map(({ name, amount }, i) => (
              <li
                key={i}
                className="rounded-2xl bg-current/10 px-4 py-2.5 sm:py-3 leading-tight"
              >
                {amount && (
                  <span className="block text-xl sm:text-3xl font-semibold">
                    {amount}
                  </span>
                )}
                <span className="block text-base sm:text-lg leading-tight break-words opacity-80">
                  {name}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p
          className={`${getInstructionSize(step.instruction)} font-medium leading-snug`}
        >
          {step.instruction}
        </p>
        {step.note && <p className="text-xl italic opacity-80">{step.note}</p>}
        {durationMs > 0 && (
          <StepTimer
            timer={timers[index] ?? createTimer(durationMs)}
            now={now}
            onStart={() => start(index, durationMs)}
            onPause={() => pause(index)}
            onReset={() => reset(index)}
          />
        )}
      </div>
    )
  }

  function renderEnd(): ReactNode {
    return (
      <div className="m-auto text-center space-y-6">
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          Bravo, c&apos;est prêt !
        </h1>
        <p className="text-xl opacity-80">Bon appétit.</p>
        <Link
          to="/recipes/$id"
          params={{ id: recipe._id }}
          className="min-h-16 px-10 inline-flex items-center text-xl font-semibold text-white bg-warm-600 hover:bg-warm-700 rounded-2xl transition-colors"
        >
          Retour à la recette
        </Link>
      </div>
    )
  }

  return (
    <div
      data-dark={isDark || undefined}
      className={`cook fixed inset-0 z-50 flex flex-col ${
        isDark ? "bg-gray-950 text-white" : "bg-white text-gray-900"
      }`}
    >
      <div
        role="progressbar"
        aria-label="Avancement de la recette"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={Math.max(0, index)}
        className="h-2 bg-warm-600/20 shrink-0"
      >
        <div
          className="h-full bg-warm-600 transition-all duration-300"
          style={{ width: `${(Math.max(0, index) / steps.length) * 100}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 p-3 sm:p-4 shrink-0">
        <Link
          to="/recipes/$id"
          params={{ id: recipe._id }}
          className={TOOL_BUTTON_CLASS}
        >
          Quitter
        </Link>
        <button
          type="button"
          onClick={() => setIsDark((dark) => !dark)}
          aria-pressed={isDark}
          className={TOOL_BUTTON_CLASS}
        >
          Mode nuit
        </button>
        <button
          type="button"
          onClick={() => setShowIngredients((shown) => !shown)}
          aria-expanded={showIngredients}
          className={TOOL_BUTTON_CLASS}
        >
          Ingrédients
        </button>
        {otherTimers.map(({ stepIndex, timer }) => (
          <button
            key={stepIndex}
            type="button"
            onClick={() => goTo(stepIndex)}
            className={`min-h-12 px-4 rounded-xl font-medium tabular-nums text-white ${
              isDone(timer) ? "bg-red-600 animate-pulse" : "bg-warm-700"
            }`}
          >
            Étape {stepIndex + 1} ·{" "}
            {isDone(timer)
              ? "terminé"
              : formatRemaining(getRemaining(timer, now))}
          </button>
        ))}
      </div>

      <div className="relative flex-1 flex min-h-0">
        <div
          key={index}
          className="flex-1 flex flex-col overflow-y-auto px-5 sm:px-10 py-4"
          onTouchStart={(e) =>
            setTouchStart({
              x: e.touches[0].clientX,
              y: e.touches[0].clientY
            })
          }
          onTouchEnd={handleTouchEnd}
        >
          {index === INTRO
            ? renderIntro()
            : isFinished
              ? renderEnd()
              : renderStep()}
        </div>

        {showIngredients && (
          <aside
            aria-label="Ingrédients"
            className={`absolute inset-y-0 right-0 w-full max-w-sm sm:static overflow-y-auto p-5 border-l border-current/20 ${
              isDark ? "bg-gray-900" : "bg-warm-50"
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-semibold">
                Ingrédients
              </h2>
              <button
                type="button"
                onClick={() => setShowIngredients(false)}
                className={TOOL_BUTTON_CLASS}
              >
                Fermer
              </button>
            </div>
            <ul className="space-y-3 text-lg">
              {ingredients.map(({ name, amount }, i) => (
                <li key={i}>
                  <span className="font-semibold">{amount}</span> — {name}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      {index !== INTRO && (
        <nav className="flex gap-3 p-3 sm:p-4 shrink-0">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            className={`${NAV_BUTTON_CLASS} border border-current/30`}
          >
            Précédent
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            disabled={isFinished}
            className={`${NAV_BUTTON_CLASS} text-white bg-warm-600 hover:bg-warm-700`}
          >
            {index === steps.length - 1 ? "Terminer" : "Suivant"}
          </button>
        </nav>
      )}
    </div>
  )
}
