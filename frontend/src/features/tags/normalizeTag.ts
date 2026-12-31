export const MIN_TAG_LENGTH = 2
export const MAX_TAG_LENGTH = 30

export function normalizeTag(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/[^\p{L}\p{N}' -]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
}
