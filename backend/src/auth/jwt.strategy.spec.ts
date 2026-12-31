import { UnauthorizedException } from "@nestjs/common"
import type { ConfigService } from "@nestjs/config"
import type { AuthService } from "./auth.service"
import { JwtStrategy } from "./jwt.strategy"
import { Role } from "./role.enum"

describe("JwtStrategy", () => {
  const validateUser = jest.fn()
  const strategy = new JwtStrategy(
    {
      get: () => "super-secret-key-at-least-32-characters-long"
    } as unknown as ConfigService,
    { validateUser } as unknown as AuthService
  )
  const payload = {
    sub: "user-id",
    email: "test@example.com",
    name: "Test",
    role: Role.ADMIN
  }

  beforeEach(() => validateUser.mockReset())

  it("should accept an access token", async () => {
    validateUser.mockResolvedValue({ role: Role.ADMIN })
    await expect(
      strategy.validate({ ...payload, type: "access" })
    ).resolves.toMatchObject(payload)
  })

  it("should use the current role, not the one in the token", async () => {
    validateUser.mockResolvedValue({ role: Role.USER })
    await expect(
      strategy.validate({ ...payload, type: "access" })
    ).resolves.toMatchObject({ role: Role.USER })
  })

  it("should reject the token of a deleted user", async () => {
    validateUser.mockResolvedValue(null)
    await expect(
      strategy.validate({ ...payload, type: "access" })
    ).rejects.toThrow(UnauthorizedException)
  })

  it.each(["refresh", undefined])(
    "should reject a token of type %s",
    async (type) => {
      await expect(strategy.validate({ ...payload, type })).rejects.toThrow(
        UnauthorizedException
      )
    }
  )
})
