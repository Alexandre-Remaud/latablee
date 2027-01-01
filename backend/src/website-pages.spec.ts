import {
  ForbiddenException,
  NotFoundException,
  UnauthorizedException
} from "@nestjs/common"
import { WebsitePages } from "./website-pages"

const ORIGIN = "https://example.com"
const ID = "507f1f77bcf86cd799439011"
const DATE = new Date("2027-01-01T12:00:00Z")

const recipe = {
  _id: ID,
  userId: "507f1f77bcf86cd799439012",
  title: "Tarte </script> & co",
  description: "Celle du dimanche",
  imageUrl: "https://example.com/full.jpg",
  imageMediumUrl: "https://example.com/medium.jpg",
  ingredients: [
    { name: "Pommes", quantity: 4, unit: "pcs" },
    { name: "Sucre", quantity: 1.5, unit: "tbsp" },
    { name: "Farine", quantity: 200, unit: "g" },
    { name: "Sel", quantity: 0, unit: "pinch" }
  ],
  steps: [
    { order: 2, instruction: "Cuire", note: "à four chaud" },
    { order: 1, instruction: "Éplucher" }
  ],
  prepTime: 20,
  cookTime: 45,
  servings: 4,
  category: "dessert",
  tags: ["automne", "famille"],
  averageRating: 4.5,
  ratingsCount: 2,
  createdAt: DATE,
  updatedAt: DATE
}

describe("WebsitePages", () => {
  const recipes = { findOne: jest.fn(), findAllForSitemap: jest.fn() }
  const collections = { findOne: jest.fn(), findAllForSitemap: jest.fn() }
  const users = { getPublicProfile: jest.fn() }
  const pages = new WebsitePages(ORIGIN, recipes, collections, users)

  beforeEach(() => {
    jest.resetAllMocks()
    recipes.findOne.mockResolvedValue(recipe)
    users.getPublicProfile.mockResolvedValue({ name: "Carole" })
  })

  async function getData(path: string): Promise<Record<string, unknown>> {
    const { head = "" } = await pages.describe(path)
    const [, json] = /ld\+json">(.*)<\/script>/.exec(head) ?? []
    return JSON.parse(json) as Record<string, unknown>
  }

  it("describes a recipe", async () => {
    const { head, text, status } = await pages.describe(`/recipes/${ID}`)
    expect(status).toBeUndefined()
    expect(head).toContain(
      `<link rel="canonical" href="${ORIGIN}/recipes/${ID}" />`
    )
    expect(head).toContain("<title>Tarte &lt;/script&gt; &amp; co — La tablée")
    expect(head?.match(/<\/script>/g)).toHaveLength(1)
    expect(text).toContain("<li>4 Pommes</li><li>1,5 c. à soupe Sucre</li>")
    expect(text).toContain("Tarte &lt;/script&gt;")
  })

  it("gives the recipe to the search engines", async () => {
    expect(await getData(`/recipes/${ID}`)).toMatchObject({
      "@type": "Recipe",
      name: "Tarte </script> & co",
      image: [recipe.imageUrl, recipe.imageMediumUrl],
      author: { "@type": "Person", name: "Carole" },
      datePublished: DATE.toISOString(),
      prepTime: "PT20M",
      cookTime: "PT45M",
      totalTime: "PT65M",
      recipeYield: "4 personnes",
      recipeCategory: "Desserts",
      keywords: "automne, famille",
      recipeIngredient: [
        "4 Pommes",
        "1,5 c. à soupe Sucre",
        "200 g Farine",
        "Sel"
      ],
      recipeInstructions: [
        { "@type": "HowToStep", text: "Éplucher" },
        { "@type": "HowToStep", text: "Cuire (à four chaud)" }
      ],
      aggregateRating: { ratingValue: 4.5, ratingCount: 2 }
    })
  })

  it("leaves out what the recipe does not have", async () => {
    users.getPublicProfile.mockRejectedValue(new NotFoundException())
    recipes.findOne.mockResolvedValue({
      ...recipe,
      imageUrl: undefined,
      imageMediumUrl: undefined,
      prepTime: 0,
      cookTime: 0,
      ratingsCount: 0
    })
    const data = await getData(`/recipes/${ID}`)
    for (const key of [
      "image",
      "author",
      "prepTime",
      "totalTime",
      "aggregateRating"
    ]) {
      expect(data).not.toHaveProperty(key)
    }
  })

  it("answers 404 for a deleted recipe", async () => {
    recipes.findOne.mockRejectedValue(new NotFoundException())
    const page = await pages.describe(`/recipes/${ID}`)
    expect(page).toMatchObject({ status: 404 })
    expect(page.head).toContain("noindex")
  })

  it("says nothing of a recipe or a collection closed to visitors", async () => {
    recipes.findOne.mockRejectedValue(new UnauthorizedException())
    collections.findOne.mockRejectedValue(new ForbiddenException())
    for (const path of [`/recipes/${ID}`, `/collections/${ID}`]) {
      expect(await pages.describe(path)).toEqual({
        head: '<meta name="robots" content="noindex" />'
      })
    }
  })

  it("does not hide a page when the database fails", async () => {
    recipes.findOne.mockRejectedValue(new Error("No database"))
    await expect(pages.describe(`/recipes/${ID}`)).rejects.toThrow()
  })

  it.each([
    "/login",
    "/recipes/add",
    `/recipes/${ID}/edit`,
    `/recipes/${ID}/cook`,
    "/collections/mine",
    "/admin/users"
  ])("keeps %s out of the search engines", async (path) => {
    const { head } = await pages.describe(path)
    expect(head).toBe('<meta name="robots" content="noindex" />')
  })

  it("describes the other public pages", async () => {
    collections.findOne.mockResolvedValue({
      _id: ID,
      name: "Noël",
      recipes: [recipe]
    })
    const head = async (path: string, category?: unknown) =>
      (await pages.describe(path, category)).head
    expect(await head("/")).toContain(`canonical" href="${ORIGIN}/"`)
    expect(await head("/recipes/")).toContain(`href="${ORIGIN}/recipes"`)
    expect(await head("/recipes", "dessert")).toContain(
      `href="${ORIGIN}/recipes?category=dessert"`
    )
    expect(await head("/recipes", "constructor")).toContain(
      `href="${ORIGIN}/recipes"`
    )
    expect(await head("/collections")).toContain("<title>Collections")
    expect(await head(`/collections/${ID}`)).toContain("<title>Noël —")
    expect(await head(`/users/${ID}`)).toContain(`href="${ORIGIN}/users/${ID}`)
  })

  it("lists the public pages in the sitemap", async () => {
    recipes.findAllForSitemap.mockResolvedValue([recipe])
    collections.findAllForSitemap.mockResolvedValue([{ _id: "abc" }])
    const sitemap = await pages.getSitemap()
    expect(sitemap.match(/(?<=<loc>)[^<]*/g)).toEqual([
      `${ORIGIN}/`,
      `${ORIGIN}/recipes`,
      `${ORIGIN}/collections`,
      `${ORIGIN}/recipes?category=dessert`,
      `${ORIGIN}/recipes/${ID}`,
      `${ORIGIN}/collections/abc`
    ])
    expect(sitemap).toContain("<lastmod>2027-01-01T12:00:00.000Z</lastmod>")
    expect(pages.getRobots()).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`)
  })
})
