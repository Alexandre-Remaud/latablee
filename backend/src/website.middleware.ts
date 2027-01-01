import express, { Router } from "express"
import { readFileSync } from "node:fs"
import * as path from "node:path"

function withMetadata(page: string, metadata: string): string {
  return page
    .replace(/<title>.*?<\/title>/s, "")
    .replace(/<meta\s+(name="description"|property="og:)[^>]*>/g, "")
    .replace("</head>", () => `${metadata}\n</head>`)
}

// Serves the built frontend next to the API, which then needs its own path:
// both have pages such as /recipes
export function serveWebsite(
  directory: string,
  apiPath: string,
  // Title, description and photo of a recipe, for the previews of its link
  getRecipeMetadata: (id: string) => Promise<string>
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
  router.get("/recipes/:id", async (req, res, next) => {
    try {
      const metadata = await getRecipeMetadata(req.params.id)
      res.setHeader("Cache-Control", "no-cache")
      res.type("html").send(withMetadata(page, metadata))
    } catch {
      // Not a recipe: the website says so itself
      next()
    }
  })
  router.use(express.static(directory))
  router.use((req, res, next) => {
    const isApi = req.path === apiPath || req.path.startsWith(`${apiPath}/`)
    const isPage = req.method === "GET" && !path.extname(req.path)
    if (isApi || !isPage) {
      next()
      return
    }
    res.setHeader("Cache-Control", "no-cache")
    res.type("html").send(page)
  })
  return router
}
