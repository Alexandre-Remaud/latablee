import express from "express"
import * as fs from "node:fs"
import * as os from "node:os"
import * as path from "node:path"
import request from "supertest"
import { serveWebsite } from "./website.middleware"

const PAGE = `<head><title>La tablée</title><meta property="og:title" content="La tablée" />
<meta name="viewport" content="width" /></head><body><div id="root"></div></body>`

describe("serveWebsite", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "website-"))
  const pages = {
    describe: jest.fn(),
    getRobots: () => "the robots",
    getSitemap: jest.fn()
  }
  const app = express()

  beforeAll(() => {
    fs.mkdirSync(path.join(directory, "assets"))
    fs.writeFileSync(path.join(directory, "index.html"), PAGE)
    fs.writeFileSync(path.join(directory, "favicon.svg"), "<svg />")
    fs.writeFileSync(path.join(directory, "assets", "app.js"), "the script")
    app.use(serveWebsite(directory, "/api", pages))
    app.get("/api/recipes", (_req, res) => {
      res.send("the API")
    })
  })

  beforeEach(() => {
    pages.describe.mockReset().mockResolvedValue({})
  })

  afterAll(() => fs.rmSync(directory, { recursive: true }))

  it.each(["/", "/recipes", "/recipes/123", "/apiculture"])(
    "sends the website for %s",
    async (url) => {
      const response = await request(app).get(url).expect(200)
      expect(response.text).toBe(PAGE)
      await request(app).head(url).expect(200)
    }
  )

  it("describes the page", async () => {
    pages.describe.mockResolvedValue({
      head: "<title>Galette à 5 $&</title>",
      text: "<h1>Galette à 5 $&</h1>"
    })
    const { text } = await request(app)
      .get("/recipes?category=dessert")
      .expect(200)
    expect(pages.describe).toHaveBeenCalledWith("/recipes", "dessert")
    expect(text).toContain("<title>Galette à 5 $&</title>\n</head>")
    expect(text).toContain("<noscript>\n<h1>Galette à 5 $&</h1>\n</noscript>")
    expect(text).toContain("viewport")
    expect(text).not.toContain("La tablée")
  })

  it("keeps the default title of a page without its own", async () => {
    pages.describe.mockResolvedValue({ status: 404, head: "<meta />" })
    const { text } = await request(app).get("/recipes/123").expect(404)
    expect(text).toContain("<title>La tablée</title>")
    expect(text).toContain("<meta />\n</head>")
  })

  it("still sends the website when the description fails", async () => {
    const log = jest.spyOn(console, "error").mockImplementation()
    pages.describe.mockRejectedValue(new Error("No database"))
    const response = await request(app).get("/recipes/123").expect(200)
    expect(response.text).toBe(PAGE)
    log.mockRestore()
  })

  it("sends the files of the search engines", async () => {
    pages.getSitemap.mockResolvedValue("<urlset />")
    const robots = await request(app).get("/robots.txt").expect(200)
    expect(robots.text).toBe("the robots")
    const sitemap = await request(app).get("/sitemap.xml").expect(200)
    expect(sitemap.headers["content-type"]).toContain("application/xml")
    expect(sitemap.text).toBe("<urlset />")
  })

  it("lets the API answer", async () => {
    const response = await request(app).get("/api/recipes").expect(200)
    expect(response.text).toBe("the API")
    await request(app).get("/api/unknown").expect(404)
  })

  it("caches the built files, and does not replace a missing one", async () => {
    const response = await request(app).get("/assets/app.js").expect(200)
    expect(response.headers["cache-control"]).toContain("immutable")
    await request(app).get("/assets/missing.js").expect(404)
    await request(app).get("/favicon.svg").expect(200)
  })

  it("refuses to hide an API without a path", () => {
    expect(() => serveWebsite(directory, "", pages)).toThrow("BACKEND_URL")
  })
})
