import { assertSeedAllowed } from "./seed-guard"

describe("assertSeedAllowed", () => {
  it.each([
    "mongodb://localhost:27017/dev",
    "mongodb://user:pass@127.0.0.1:27018/dev?authSource=admin",
    "mongodb://[::1]:27017"
  ])("should accept the local URI %s", (uri) => {
    expect(() => assertSeedAllowed(uri, "development")).not.toThrow()
  })

  it.each([
    "mongodb+srv://user:pass@cluster0.example.net/prod",
    "mongodb://localhost:27017,db.example.com:27017/prod",
    "mongodb://localhost@db.example.com/prod"
  ])("should refuse the remote URI %s", (uri) => {
    expect(() => assertSeedAllowed(uri)).toThrow("Seed refusé")
  })

  it("should refuse to run in production", () => {
    expect(() =>
      assertSeedAllowed("mongodb://localhost:27017/dev", "production")
    ).toThrow("Seed refusé")
  })
})
