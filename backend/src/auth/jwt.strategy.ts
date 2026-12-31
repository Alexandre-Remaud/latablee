import { Injectable, UnauthorizedException } from "@nestjs/common"
import { PassportStrategy } from "@nestjs/passport"
import { ExtractJwt, Strategy } from "passport-jwt"
import { ConfigService } from "@nestjs/config"
import type { Request } from "express"
import { AuthService, type JwtPayload } from "./auth.service"

interface RequestWithCookies extends Request {
  cookies: Record<string, string>
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly authService: AuthService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: RequestWithCookies | undefined) => {
          if (req && req.cookies && "access_token" in req.cookies) {
            return req.cookies.access_token
          }
          return null
        }
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>("JWT_SECRET")!
    })
  }

  async validate(payload: JwtPayload & { type?: string }): Promise<JwtPayload> {
    if (payload.type !== "access") {
      throw new UnauthorizedException()
    }
    // A role change or a deleted account must apply before the token expires
    const user = await this.authService.validateUser(payload)
    if (!user) {
      throw new UnauthorizedException()
    }
    return { ...payload, role: user.role }
  }
}
