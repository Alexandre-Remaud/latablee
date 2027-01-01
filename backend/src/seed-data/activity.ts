import type { Types } from "mongoose"

type Author = { _id: Types.ObjectId }
type SeedRecipe = {
  _id: Types.ObjectId
  userId: Types.ObjectId
  createdAt: Date
}
type Pair = { userId: Types.ObjectId; recipeId: Types.ObjectId }

const COMMENTS: Record<number, string[]> = {
  5: [
    "Un régal, toute la famille en a repris.",
    "Réussie du premier coup, les explications sont très claires.",
    "Ma nouvelle recette de référence.",
    "Testée samedi avec des amis : il n'est rien resté.",
    "Exactement le goût que je cherchais.",
    "Simple, précis et délicieux. Merci !"
  ],
  4: [
    "Très bon, j'ai juste ajusté l'assaisonnement.",
    "Excellent, mais comptez un peu plus de temps que prévu.",
    "Très bonne recette, je la referai.",
    "Bien équilibré. La prochaine fois je doublerai les quantités."
  ],
  3: [
    "Bon, mais un peu fade à mon goût.",
    "Correct, j'attendais un peu plus de caractère."
  ],
  2: ["Pas vraiment réussi chez moi, je retenterai."]
}

const DAY = 24 * 60 * 60 * 1000

// Same numbers on every run, so that the demo always looks the same
function createRandom() {
  let state = 7
  return () => (state = (state * 16807) % 2147483647) / 2147483647
}

// Spreads the recipes over the last six months, in a mixed order
export function spreadDates(count: number): Date[] {
  const random = createRandom()
  const dates = Array.from(
    { length: count },
    (_, i) => new Date(Date.now() - (1 + i * 2.6) * DAY)
  )
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[dates[i], dates[j]] = [dates[j], dates[i]]
  }
  return dates
}

// Completes the written reviews and favorites. Nobody rates their own recipe.
export function buildActivity(
  users: Author[],
  recipes: SeedRecipe[],
  existing: { reviews: Pair[]; favorites: Pair[] }
) {
  const random = createRandom()
  const key = (pair: Pair) =>
    `${pair.userId.toString()}:${pair.recipeId.toString()}`
  const reviewed = new Set(existing.reviews.map(key))
  const liked = new Set(existing.favorites.map(key))
  const reviews: (Pair & {
    rating: number
    comment?: string
    createdAt: Date
  })[] = []
  const favorites: Pair[] = []

  for (const recipe of recipes) {
    const popularity = random()
    for (const user of users) {
      if (user._id.equals(recipe.userId)) continue
      const pair = { userId: user._id, recipeId: recipe._id }

      if (!reviewed.has(key(pair)) && random() < 0.25 + popularity * 0.55) {
        const draw = random()
        const rating = draw < 0.55 ? 5 : draw < 0.88 ? 4 : draw < 0.97 ? 3 : 2
        const comments = COMMENTS[rating]
        const age = Date.now() - recipe.createdAt.getTime()
        reviews.push({
          ...pair,
          rating,
          comment:
            random() < 0.75
              ? comments[Math.floor(random() * comments.length)]
              : undefined,
          createdAt: new Date(recipe.createdAt.getTime() + random() * age)
        })
      }
      if (!liked.has(key(pair)) && random() < 0.1 + popularity * 0.3) {
        favorites.push(pair)
      }
    }
  }
  return { reviews, favorites }
}
