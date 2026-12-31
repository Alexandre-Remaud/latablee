import type { Request, Response } from "express"
import { originCheck } from "./origin-check.middleware"

describe("originCheck", () => {
  const run = (method: string, headers: Record<string, string>) => {
    const next = jest.fn()
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    originCheck("https://front.example")(
      { method, headers } as unknown as Request,
      res as unknown as Response,
      next
    )
    return { next, res }
  }

  it.each([
    ["GET", { origin: "https://evil.example" }],
    ["POST", { origin: "https://front.example" }],
    ["POST", { "sec-fetch-site": "same-site" }],
    ["POST", {}]
  ])("should let %s %j through", (method, headers) => {
    expect(
      run(method, headers as Record<string, string>).next
    ).toHaveBeenCalled()
  })

  it.each([
    ["POST", { origin: "https://evil.example" }],
    ["DELETE", { origin: "null" }],
    ["PATCH", { "sec-fetch-site": "cross-site" }]
  ])("should block %s %j", (method, headers) => {
    const { next, res } = run(method, headers as Record<string, string>)

    expect(next).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(403)
  })
})
