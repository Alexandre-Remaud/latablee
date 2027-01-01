import type { Recipe } from "@recipes/contract"
import { getCategoryLabel } from "@recipes/constants/labels"
import { formatDuration, getTotalMinutes } from "@recipes/duration"

type Props = {
  recipe: Pick<Recipe, "category" | "prepTime" | "cookTime" | "averageRating">
  showCategory?: boolean
}

export default function RecipeFacts({ recipe, showCategory = true }: Props) {
  const minutes = getTotalMinutes(recipe)
  const rating = recipe.averageRating ?? 0

  return (
    <p className="facts">
      {showCategory && recipe.category && (
        <span>{getCategoryLabel(recipe.category)}</span>
      )}
      {minutes > 0 && <span>{formatDuration(minutes)}</span>}
      {rating > 0 && (
        <span>
          <svg
            className="star"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="m12 2 3 6.600 7 .8-5.200 4.800 1.400 7.100L12 17.800 5.800 21.300l1.400-7.100L2 9.400l7-.8Z" />
          </svg>
          <span className="sr-only">Note : </span>
          {rating.toLocaleString("fr-FR", {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1
          })}
        </span>
      )}
    </p>
  )
}
