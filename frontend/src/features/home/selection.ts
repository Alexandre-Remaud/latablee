import type { Recipe } from "@recipes/contract"

const POOL_SIZE = 14
const GOOD_RATING = 4
const DAY_MS = 24 * 60 * 60 * 1000

/** Best rated first; recipes without any review are left out. */
export function getBestRated(recipes: Recipe[]) {
  return recipes
    .filter((recipe) => (recipe.averageRating ?? 0) > 0)
    .sort(
      (a, b) =>
        (b.averageRating ?? 0) - (a.averageRating ?? 0) ||
        (b.ratingsCount ?? 0) - (a.ratingsCount ?? 0)
    )
}

/**
 * Recipe of the day: everyone sees the same one, and it changes at midnight.
 * It turns among the best rated recipes with a photo, completed with the
 * latest ones (`recipes` is sorted by date) while there are few reviews.
 */
export function getRecipeOfTheDay(recipes: Recipe[], date = new Date()) {
  const withPhoto = recipes.filter((recipe) => recipe.imageUrl)
  const wellRated = getBestRated(withPhoto).filter(
    (recipe) => (recipe.averageRating ?? 0) >= GOOD_RATING
  )
  const pool = [...new Set([...wellRated, ...withPhoto])]
    .slice(0, POOL_SIZE)
    // A new review must not change the recipe in the middle of the day
    .sort((a, b) => a._id.localeCompare(b._id))
  if (!pool.length) return undefined

  const day = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS
  )
  return pool[day % pool.length]
}
