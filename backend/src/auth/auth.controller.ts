import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Res,
  Get,
  Req,
  Logger
} from "@nestjs/common"
import { Throttle } from "@nestjs/throttler"
import type { Response, Request } from "express"
import { MailService } from "../mail/mail.service"
import { AccountLinksService } from "./account-links.service"
import { AuthService } from "./auth.service"
import { RegisterDto } from "./dto/register.dto"
import { LoginDto } from "./dto/login.dto"
import { EmailDto } from "./dto/email.dto"
import { ResetPasswordDto } from "./dto/reset-password.dto"
import { TokenDto } from "./dto/token.dto"
import { Public } from "./decorators/public.decorator"
import { CurrentUser } from "./decorators/current-user.decorator"
import {
  setAuthCookies,
  clearAuthCookies,
  setRefreshCookie,
  clearRefreshCookie
} from "./utils/cookies.util"
import type { JwtPayload } from "./auth.service"

const HOUR_MS = 60 * 60 * 1000

@Controller("auth")
export class AuthController {
  private readonly logger = new Logger(AuthController.name)

  constructor(
    private readonly authService: AuthService,
    private readonly accountLinks: AccountLinksService,
    private readonly mail: MailService
  ) {}

  @Public()
  @Throttle({ default: { limit: 10, ttl: HOUR_MS } })
  @Post("register")
  async register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.register(registerDto)
    if ("confirmationSent" in result) return result
    setAuthCookies(res, result.accessToken)
    setRefreshCookie(res, result.refreshToken)
    return { user: result.user }
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post("login")
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.login(loginDto)
    setAuthCookies(res, result.accessToken)
    setRefreshCookie(res, result.refreshToken)
    return { user: result.user }
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const refreshToken = req.cookies?.refresh_token as string | undefined
    if (!refreshToken) {
      res
        .status(HttpStatus.UNAUTHORIZED)
        .json({ message: "Refresh token manquant" })
      return
    }

    const tokens = await this.authService.refreshTokens(refreshToken)
    setAuthCookies(res, tokens.accessToken)
    setRefreshCookie(res, tokens.refreshToken)
    return { message: "Tokens refreshed" }
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: HOUR_MS } })
  @Post("forgot-password")
  @HttpCode(HttpStatus.OK)
  forgotPassword(@Body() { email }: EmailDto) {
    this.mail.assertAvailable()
    this.mail.assertShareLeft("member")
    this.runInBackground(this.accountLinks.sendPasswordReset(email))
    return {
      message: "Si un compte existe avec cette adresse, un email est parti"
    }
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post("reset-password")
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() { token, password }: ResetPasswordDto) {
    await this.accountLinks.resetPassword(token, password)
    return { message: "Mot de passe mis à jour avec succès" }
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: HOUR_MS } })
  @Post("resend-confirmation")
  @HttpCode(HttpStatus.OK)
  resendConfirmation(@Body() { email }: EmailDto) {
    this.mail.assertAvailable()
    this.mail.assertShareLeft("signup")
    this.runInBackground(this.accountLinks.resendConfirmation(email))
    return { message: "Si cette adresse reste à confirmer, un email est parti" }
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post("confirm-email")
  @HttpCode(HttpStatus.OK)
  async confirmEmail(@Body() { token }: TokenDto) {
    await this.accountLinks.confirmEmail(token)
    return { message: "Adresse confirmée" }
  }

  // Neither the answer nor the time it takes may tell whether the account exists
  private runInBackground(task: Promise<void>): void {
    task.catch((error: unknown) =>
      this.logger.warn(error instanceof Error ? error.message : "Unknown error")
    )
  }

  @Post("logout")
  @HttpCode(HttpStatus.OK)
  async logout(
    @Res({ passthrough: true }) res: Response,
    @CurrentUser() user: JwtPayload
  ) {
    await this.authService.logout(user.sub)
    clearAuthCookies(res)
    clearRefreshCookie(res)
    return { message: "Déconnexion réussie" }
  }

  @Get("me")
  async getProfile(@CurrentUser() user: JwtPayload) {
    const fullUser = await this.authService.validateUser(user)
    if (!fullUser) {
      return {
        id: user.sub,
        email: user.email,
        name: user.name,
        role: user.role
      }
    }
    const { password: _password, __v: _v, ...rest } = fullUser.toObject()
    return rest
  }
}
