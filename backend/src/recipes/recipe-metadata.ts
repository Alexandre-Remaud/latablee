import {
  escapeHtml,
  pageMetadata,
  structuredData
} from "../common/page-metadata"
import { Recipe } from "./entities/recipe.entity"

// Same labels as in the frontend (constants/dish-types.ts and constants/ingredientUnits.ts)
export const DISH_TYPES: Record<string, string> = {
  starter: "Entrées",
  main_course: "Plats",
  dessert: "Desserts",
  appetizer: "Apéritifs",
  side_dish: "Accompagnements",
  snack: "Collations",
  beverage: "Boissons",
  sauce: "Sauces"
}

const UNITS: Record<string, string> = {
  pcs: "",
  tbsp: "c. à soupe",
  tsp: "c. à café",
  pinch: "pincée",
  slice: "tranche(s)",
  clove: "gousse(s)"
}

export function recipeMetadata(
  recipe: Pick<Recipe, "title" | "description" | "imageMediumUrl" | "imageUrl">,
  url: string
): string {
  return pageMetadata({
    title: recipe.title,
    description: recipe.description ?? "",
    image: recipe.imageMediumUrl || recipe.imageUrl || undefined,
    url,
    type: "article"
  })
}

function ingredientLines({ ingredients }: Pick<Recipe, "ingredients">) {
  return ingredients.map(({ name, quantity, unit }) =>
    [
      quantity > 0 &&
        quantity.toLocaleString("fr-FR", { maximumFractionDigits: 2 }),
      quantity > 0 && (UNITS[unit] ?? unit),
      name
    ]
      .filter(Boolean)
      .join(" ")
  )
}

function stepTexts({ steps }: Pick<Recipe, "steps">) {
  return [...steps]
    .sort((a, b) => a.order - b.order)
    .map(({ instruction, note }) =>
      note ? `${instruction} (${note})` : instruction
    )
}

// An empty time means that nobody filled it in
function toDuration(minutes = 0) {
  return minutes > 0 ? `PT${Math.round(minutes)}M` : undefined
}

// Lets Google show the photo, the time and the rating in its results
export function recipeStructuredData(
  recipe: Recipe,
  url: string,
  author?: string
): string {
  const { prepTime = 0, cookTime = 0, tags = [], servings } = recipe
  const images = [recipe.imageUrl, recipe.imageMediumUrl].filter(Boolean)
  return structuredData({
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.description,
    url,
    inLanguage: "fr",
    image: images.length ? images : undefined,
    author: author ? { "@type": "Person", name: author } : undefined,
    datePublished: recipe.createdAt,
    dateModified: recipe.updatedAt,
    prepTime: toDuration(prepTime),
    cookTime: toDuration(cookTime),
    totalTime: toDuration(prepTime + cookTime),
    recipeYield: servings
      ? `${servings} personne${servings > 1 ? "s" : ""}`
      : undefined,
    recipeCategory: recipe.category && DISH_TYPES[recipe.category],
    keywords: tags.length ? tags.join(", ") : undefined,
    recipeIngredient: ingredientLines(recipe),
    recipeInstructions: stepTexts(recipe).map((text) => ({
      "@type": "HowToStep",
      text
    })),
    aggregateRating: recipe.ratingsCount
      ? {
          "@type": "AggregateRating",
          ratingValue: recipe.averageRating,
          ratingCount: recipe.ratingsCount
        }
      : undefined
  })
}

// The recipe for the readers that do not run scripts
export function recipeText(recipe: Recipe): string {
  const list = (items: string[]) =>
    items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")
  return [
    `<h1>${escapeHtml(recipe.title)}</h1>`,
    `<p>${escapeHtml(recipe.description ?? "")}</p>`,
    `<h2>Ingrédients</h2><ul>${list(ingredientLines(recipe))}</ul>`,
    `<h2>Préparation</h2><ol>${list(stepTexts(recipe))}</ol>`
  ].join("\n")
}
