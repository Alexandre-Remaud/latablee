import type { ExecutionContext } from "@nestjs/common"
import { statfs } from "node:fs/promises"
import { DiskSpaceGuard } from "./disk-space.guard"

jest.mock("node:fs/promises", () => ({ statfs: jest.fn() }))

const request = (method: string, path: string) =>
  ({
    switchToHttp: () => ({ getRequest: () => ({ method, path }) })
  }) as unknown as ExecutionContext
const setFreeGigabytes = (bavail: number) =>
  (statfs as jest.Mock).mockResolvedValue({ bavail, bsize: 1024 ** 3 })

describe("DiskSpaceGuard", () => {
  beforeEach(() => {
    process.env.NODE_ENV = "production"
  })
  afterEach(() => {
    process.env.NODE_ENV = "test"
  })

  it("should accept what visitors add while there is room", async () => {
    setFreeGigabytes(20)

    await expect(
      new DiskSpaceGuard().canActivate(request("POST", "/api/recipes"))
    ).resolves.toBe(true)
  })

  it.each([
    ["POST", "/api/recipes"],
    ["POST", "/api/upload/image"],
    ["POST", "/api/auth/register"],
    ["PUT", "/api/meal-plans"]
  ])("should refuse %s %s on a full disk", async (method, path) => {
    setFreeGigabytes(4)

    await expect(
      new DiskSpaceGuard().canActivate(request(method, path))
    ).rejects.toMatchObject({ status: 507 })
  })

  it.each([
    ["GET", "/api/recipes"],
    ["DELETE", "/api/recipes/1"],
    ["POST", "/api/auth/login"]
  ])("should still accept %s %s on a full disk", async (method, path) => {
    setFreeGigabytes(4)

    await expect(
      new DiskSpaceGuard().canActivate(request(method, path))
    ).resolves.toBe(true)
  })
})
