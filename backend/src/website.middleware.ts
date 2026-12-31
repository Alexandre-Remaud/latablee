import express, { Router } from "express"
import { readFileSync } from "node:fs"
import * as path from "node:path"

// Serves the built frontend next to the API, which then needs its own path:
// both have pages such as /recipes
export function serveWebsite(directory: string, apiPath: string): Router {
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
