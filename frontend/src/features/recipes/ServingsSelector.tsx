import { MAX_SERVINGS, MIN_SERVINGS } from "@recipes/quantity"

type Props = {
  servings: number
  originalServings: number
  onChange: (servings: number) => void
}

const BUTTON_CLASS =
  "w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:border-warm-300 hover:text-warm-600 transition-colors font-medium disabled:opacity-40 disabled:cursor-not-allowed"

export default function ServingsSelector({
  servings,
  originalServings,
  onChange
}: Props) {
  const isAdjusted = servings !== originalServings

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => onChange(servings - 1)}
        disabled={servings <= MIN_SERVINGS}
        aria-label="Retirer une portion"
        className={BUTTON_CLASS}
      >
        −
      </button>
      <span className="text-sm font-medium text-gray-800" aria-live="polite">
        {servings} portion{servings > 1 ? "s" : ""}
        {isAdjusted && (
          <span className="font-normal text-gray-500">
            {" "}
            (original : {originalServings})
          </span>
        )}
      </span>
      <button
        type="button"
        onClick={() => onChange(servings + 1)}
        disabled={servings >= MAX_SERVINGS}
        aria-label="Ajouter une portion"
        className={BUTTON_CLASS}
      >
        +
      </button>
      {isAdjusted && (
        <button
          type="button"
          onClick={() => onChange(originalServings)}
          className="text-sm text-warm-600 hover:text-warm-700 underline underline-offset-2"
        >
          Réinitialiser
        </button>
      )}
    </div>
  )
}
