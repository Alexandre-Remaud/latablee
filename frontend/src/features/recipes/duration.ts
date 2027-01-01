import type { Recipe } from "@recipes/contract"

export const getTotalMinutes = ({
  prepTime,
  cookTime
}: Pick<Recipe, "prepTime" | "cookTime">) => (prepTime ?? 0) + (cookTime ?? 0)

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`
  const rest = minutes % 60
  const hours = `${Math.floor(minutes / 60)} h`
  return rest ? `${hours} ${String(rest).padStart(2, "0")}` : hours
}
