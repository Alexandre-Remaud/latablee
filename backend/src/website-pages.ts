import { HttpException, HttpStatus } from "@nestjs/common"
import { CollectionsService } from "./collections/collections.service"
import { pageMetadata, structuredData } from "./common/page-metadata"
import {
  DISH_TYPES,
  recipeMetadata,
  recipeStructuredData,
  recipeText
} from "./recipes/recipe-metadata"
import { RecipesService } from "./recipes/recipes.service"
import { UsersService } from "./users/users.service"

export interface PageDescription {
  status?: number
  // Added to the <head>. With a <title>, it replaces the default metadata.
  head?: string
  // For the readers that do not run scripts
  text?: string
}

const NOT_INDEXED = { head: '<meta name="robots" content="noindex" />' }

// What the search engines and the previews of a link know about the pages of the website.
// A page which is not described here stays out of the search engines.
export class WebsitePages {
  constructor(
    private readonly origin: string,
    private readonly recipes: Pick<
      RecipesService,
      "findOne" | "findAllForSitemap"
    >,
    private readonly collections: Pick<
      CollectionsService,
      "findOne" | "findAllForSitemap"
    >,
    private readonly users: Pick<UsersService, "getPublicProfile">
  ) {}

  async describe(path: string, category?: unknown): Promise<PageDescription> {
    const [section, id, ...rest] = path.split("/").filter(Boolean)
    if (!section) return this.describeHome()
    if (rest.length) return NOT_INDEXED

    try {
      if (section === "recipes") {
        if (!id) return this.describeRecipes(category)
        if (id !== "add") return await this.describeRecipe(id)
      }
      if (section === "collections") {
        if (!id) return this.describeCollections()
        if (id !== "mine") return await this.describeCollection(id)
      }
      if (section === "users" && id) {
        const url = `${this.origin}/users/${encodeURIComponent(id)}`
        return { head: `<link rel="canonical" href="${url}" />` }
      }
    } catch (error) {
      // The website says so itself. Without the status, a deleted recipe would stay in Google.
      if (!(error instanceof HttpException)) throw error
      const status = error.getStatus() as HttpStatus
      const isMissing =
        status === HttpStatus.NOT_FOUND || status === HttpStatus.BAD_REQUEST
      return isMissing ? { status: 404, ...NOT_INDEXED } : NOT_INDEXED
    }
    return NOT_INDEXED
  }

  private describeHome(): PageDescription {
    const url = `${this.origin}/`
    return {
      head: [
        `<link rel="canonical" href="${url}" />`,
        `<meta property="og:url" content="${url}" />`,
        structuredData({ "@type": "WebSite", name: "La tablée", url })
      ].join("\n")
    }
  }

  private describeRecipes(category: unknown): PageDescription {
    const label =
      typeof category === "string" && Object.hasOwn(DISH_TYPES, category)
        ? DISH_TYPES[category]
        : undefined
    return {
      head: pageMetadata({
        title: label ? `${label} : recettes maison` : "Recettes maison",
        description: `${label ?? "Entrées, plats, desserts"} : découvrez les recettes maison partagées sur La tablée.`,
        url: label
          ? this.categoryUrl(category as string)
          : `${this.origin}/recipes`
      })
    }
  }

  private async describeRecipe(id: string): Promise<PageDescription> {
    const recipe = await this.recipes.findOne(id)
    const url = `${this.origin}/recipes/${recipe._id.toString()}`
    const author = await this.users
      .getPublicProfile(recipe.userId.toString())
      .then(({ name }) => name)
      // The account may be gone
      .catch(() => undefined)
    return {
      head: [
        recipeMetadata(recipe, url),
        recipeStructuredData(recipe, url, author)
      ].join("\n"),
      text: recipeText(recipe)
    }
  }

  private describeCollections(): PageDescription {
    return {
      head: pageMetadata({
        title: "Collections à découvrir",
        description:
          "Des recettes maison réunies par thème par les membres de La tablée.",
        url: `${this.origin}/collections`
      })
    }
  }

  private async describeCollection(id: string): Promise<PageDescription> {
    const collection = await this.collections.findOne(id, undefined)
    return {
      head: pageMetadata({
        title: collection.name,
        description:
          collection.description ||
          `Une collection de recettes maison : ${collection.recipes.map(({ title }) => title).join(", ")}`,
        image: collection.coverImage,
        url: `${this.origin}/collections/${collection._id.toString()}`
      })
    }
  }

  private categoryUrl(category: string) {
    return `${this.origin}/recipes?category=${category}`
  }

  getRobots(): string {
    // The API stays allowed: Google needs it to display the pages
    return `User-agent: *\nAllow: /\n\nSitemap: ${this.origin}/sitemap.xml\n`
  }

  async getSitemap(): Promise<string> {
    const [recipes, collections] = await Promise.all([
      this.recipes.findAllForSitemap(),
      this.collections.findAllForSitemap()
    ])
    const categories = new Set(recipes.map(({ category }) => category))
    const pages: { url: string; updatedAt?: Date }[] = [
      { url: `${this.origin}/` },
      { url: `${this.origin}/recipes` },
      { url: `${this.origin}/collections` },
      ...Object.keys(DISH_TYPES)
        .filter((category) => categories.has(category))
        .map((category) => ({ url: this.categoryUrl(category) })),
      ...recipes.map(({ _id, updatedAt }) => ({
        url: `${this.origin}/recipes/${_id.toString()}`,
        updatedAt
      })),
      ...collections.map(({ _id, updatedAt }) => ({
        url: `${this.origin}/collections/${_id.toString()}`,
        updatedAt
      }))
    ]
    return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...pages.map(({ url, updatedAt }) => {
        const date = updatedAt
          ? `<lastmod>${updatedAt.toISOString()}</lastmod>`
          : ""
        return `<url><loc>${url}</loc>${date}</url>`
      }),
      "</urlset>"
    ].join("\n")
  }
}
