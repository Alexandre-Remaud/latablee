export interface PageMetadata {
  title: string
  description: string
  url: string
  image?: string
  type?: "website" | "article"
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

// What search engines and the previews of a link show. Messaging apps and social
// networks do not run scripts.
export function pageMetadata(page: PageMetadata): string {
  const { title, url, image, type = "website" } = page
  const text = page.description
  const description = text.length > 160 ? text.slice(0, 157) + "..." : text
  const meta = (kind: "name" | "property", key: string, value?: string) =>
    value !== undefined
      ? `<meta ${kind}="${key}" content="${escapeHtml(value)}" />`
      : ""

  return [
    `<title>${escapeHtml(title)} — La tablée</title>`,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    meta("name", "description", description),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    meta("property", "og:image", image),
    meta("property", "og:url", url),
    meta("property", "og:type", type),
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

// Data for search engines (schema.org). "<" is escaped: a text with "</script>" would end the tag.
export function structuredData(data: Record<string, unknown>): string {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data })
  return `<script type="application/ld+json">${json.replace(/</g, "\\u003c")}</script>`
}
