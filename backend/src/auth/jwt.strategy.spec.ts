import { UnauthorizedException } from "@nestjs/common"
import type { ConfigService } from "@nestjs/config"
import { JwtStrategy } from "./jwt.strategy"
import { Role } from "./role.enum"

describe("JwtStrategy", () => {
  const strategy = new JwtStrategy({
    get: () => "super-secret-key-at-least-32-characters-long"
  } as unknown as ConfigService)
  const payload = {
    sub: "user-id",
    email: "test@example.com",
    name: "Test",
    role: Role.USER
  }

  it("should accept an access token", () => {
    expect(strategy.validate({ ...payload, type: "access" })).toMatchObject(
      payload
    )
  })

  it.each(["refresh", undefined])(
    "should reject a token of type %s",
    (type) => {
      expect(() => strategy.validate({ ...payload, type })).toThrow(
        UnauthorizedException
      )
    }
  )
})
