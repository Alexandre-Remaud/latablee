import express from "express"
import * as fs from "node:fs"
import * as os from "node:os"
import * as path from "node:path"
import request from "supertest"
import { serveWebsite } from "./website.middleware"

describe("serveWebsite", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "website-"))
  const app = express()

  beforeAll(() => {
    fs.mkdirSync(path.join(directory, "assets"))
    fs.writeFileSync(path.join(directory, "index.html"), "the website")
    fs.writeFileSync(path.join(directory, "assets", "app.js"), "the script")
    app.use(serveWebsite(directory, "/api"))
    app.get("/api/recipes", (_req, res) => {
      res.send("the API")
    })
  })

  afterAll(() => fs.rmSync(directory, { recursive: true }))

  it.each(["/", "/recipes", "/recipes/123", "/apiculture"])(
    "sends the website for %s",
    async (url) => {
      const response = await request(app).get(url).expect(200)
      expect(response.text).toBe("the website")
    }
  )

  it("lets the API answer", async () => {
    const response = await request(app).get("/api/recipes").expect(200)
    expect(response.text).toBe("the API")
    await request(app).get("/api/unknown").expect(404)
  })

  it("caches the built files, and does not replace a missing one", async () => {
    const response = await request(app).get("/assets/app.js").expect(200)
    expect(response.headers["cache-control"]).toContain("immutable")
    await request(app).get("/assets/missing.js").expect(404)
  })

  it("refuses to hide an API without a path", () => {
    expect(() => serveWebsite(directory, "")).toThrow("BACKEND_URL")
  })
})
