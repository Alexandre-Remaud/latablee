const MAX_TAGS = 10
const MIN_LENGTH = 2
const MAX_LENGTH = 30

export function normalizeTag(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/[^\p{L}\p{N}' -]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function normalizeTags(tags: string[]): string[] {
  const normalized = tags
    .map(normalizeTag)
    .filter((tag) => tag.length >= MIN_LENGTH && tag.length <= MAX_LENGTH)
  return [...new Set(normalized)].slice(0, MAX_TAGS)
}
