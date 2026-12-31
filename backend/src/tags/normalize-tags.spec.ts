import { normalizeTags } from "./normalize-tags"

describe("normalizeTags", () => {
  it("should lowercase, trim and keep accents", () => {
    expect(normalizeTags(["  Végétarien ", "SANS  gluten"])).toEqual([
      "végétarien",
      "sans gluten"
    ])
  })

  it("should replace special characters, including the comma used in URLs", () => {
    expect(normalizeTags(["rapide, facile", "<b>noël</b>", "d'été"])).toEqual([
      "rapide facile",
      "b noël b",
      "d'été"
    ])
  })

  it("should drop duplicates and tags that end up too short or too long", () => {
    expect(
      normalizeTags(["Rapide", "rapide", "a", "!!!", "x".repeat(31)])
    ).toEqual(["rapide"])
  })

  it("should keep at most 10 tags", () => {
    const tags = Array.from({ length: 12 }, (_, i) => `tag ${i}`)
    expect(normalizeTags(tags)).toHaveLength(10)
  })
})
