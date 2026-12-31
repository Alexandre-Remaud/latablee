import { getApiPath } from "./api-path"

describe("getApiPath", () => {
  it.each([
    ["https://example.com/api", "/api"],
    ["https://example.com/api/", "/api"],
    ["http://localhost:5000", ""],
    ["", ""]
  ])("reads the path of %s", (url, expected) => {
    expect(getApiPath(url)).toBe(expected)
  })
})
