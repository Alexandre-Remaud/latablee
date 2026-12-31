import type { NextFunction, Request, Response } from "express"

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"])

export function originCheck(allowedOrigin: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (SAFE_METHODS.has(req.method)) {
      next()
      return
    }

    const origin = req.headers.origin
    const isForeign = origin
      ? origin !== allowedOrigin
      : req.headers["sec-fetch-site"] === "cross-site"

    if (isForeign) {
      res
        .status(403)
        .json({ statusCode: 403, message: "Origine non autorisée" })
      return
    }
    next()
  }
}
