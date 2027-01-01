import { Recipe } from "./entities/recipe.entity"

type Shared = Pick<
  Recipe,
  "title" | "description" | "imageMediumUrl" | "imageUrl"
>

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

// What messaging apps and social networks show for a link: they do not run scripts
export function recipeMetadata(recipe: Shared, url: string): string {
  const { title } = recipe
  const text = recipe.description ?? ""
  const description = text.length > 160 ? text.slice(0, 157) + "..." : text
  const image = recipe.imageMediumUrl || recipe.imageUrl || undefined
  const meta = (kind: "name" | "property", key: string, value?: string) =>
    value !== undefined
      ? `<meta ${kind}="${key}" content="${escapeHtml(value)}" />`
      : ""

  return [
    `<title>${escapeHtml(title)} — La tablée</title>`,
    meta("name", "description", description),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    meta("property", "og:image", image),
    meta("property", "og:url", url),
    meta("property", "og:type", "article"),
    meta("property", "og:site_name", "La tablée"),
    meta("property", "og:locale", "fr_FR"),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", title),
    meta("name", "twitter:description", description),
    meta("name", "twitter:image", image)
  ]
    .filter(Boolean)
    .join("\n")
}
