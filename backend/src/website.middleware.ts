import express, { Router } from "express"
import { readFileSync } from "node:fs"
import * as path from "node:path"
import type { PageDescription, WebsitePages } from "./website-pages"

function withDescription(
  page: string,
  { head, text }: PageDescription
): string {
  let html = page
  if (head?.includes("<title>")) {
    html = html
      .replace(/<title>.*?<\/title>/s, "")
      .replace(/<meta\s+(name="description"|property="og:)[^>]*>/g, "")
  }
  if (head) html = html.replace("</head>", () => `${head}\n</head>`)
  if (text) {
    html = html.replace(
      "<body>",
      () => `<body>\n<noscript>\n${text}\n</noscript>`
    )
  }
  return html
}

// Serves the built frontend next to the API, which then needs its own path:
// both have pages such as /recipes
export function serveWebsite(
  directory: string,
  apiPath: string,
  pages: Pick<WebsitePages, "describe" | "getRobots" | "getSitemap">
): Router {
  if (!apiPath) {
    throw new Error("FRONTEND_DIR needs a path in BACKEND_URL, such as /api")
  }

  const page = readFileSync(path.join(directory, "index.html"), "utf8")
  const router = Router()
  router.use(
    "/assets",
    express.static(path.join(directory, "assets"), {
      immutable: true,
      maxAge: "1y"
    })
  )
  router.get("/robots.txt", (_req, res) => {
    res.type("text").send(pages.getRobots())
  })
  router.get("/sitemap.xml", async (_req, res) => {
    const sitemap = await pages.getSitemap()
    res.setHeader("Cache-Control", "public, max-age=3600")
    res.type("xml").send(sitemap)
  })
  // Without the home page, which is described below like the others
  router.use(express.static(directory, { index: false }))
  router.use(async (req, res, next) => {
    const isApi = req.path === apiPath || req.path.startsWith(`${apiPath}/`)
    const isPage =
      ["GET", "HEAD"].includes(req.method) && !path.extname(req.path)
    if (isApi || !isPage) {
      next()
      return
    }
    const description = await pages
      .describe(req.path, req.query.category)
      .catch((error: unknown): PageDescription => {
        // The website still works without it
        console.error("Could not describe a page:", error)
        return {}
      })
    res.status(description.status ?? 200)
    res.setHeader("Cache-Control", "no-cache")
    res.type("html").send(withDescription(page, description))
  })
  return router
}
