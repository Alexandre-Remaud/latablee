import { Controller, Get, Patch, Body, Param, Query, Res } from "@nestjs/common"
import type { Response } from "express"
import { Throttle } from "@nestjs/throttler"
import { UsersService } from "./users.service"
import { UpdateProfileDto } from "./dto/update-profile.dto"
import { ChangeEmailDto } from "./dto/change-email.dto"
import { ChangePasswordDto } from "./dto/change-password.dto"
import { Public } from "../auth/decorators/public.decorator"
import { CurrentUser } from "../auth/decorators/current-user.decorator"
import { AuthService } from "../auth/auth.service"
import { setAuthCookies, setRefreshCookie } from "../auth/utils/cookies.util"
import { FavoritesService } from "../favorites/favorites.service"

@Controller("users")
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly favoritesService: FavoritesService,
    private readonly authService: AuthService
  ) {}

  @Get("me/favorites")
  getMyFavorites(
    @CurrentUser("sub") userId: string,
    @Query("skip") skip?: string,
    @Query("limit") limit?: string
  ) {
    return this.favoritesService.getUserFavorites(
      userId,
      skip ? parseInt(skip, 10) : 0,
      limit ? parseInt(limit, 10) : 20
    )
  }

  @Public()
  @Get(":id/profile")
  getPublicProfile(@Param("id") id: string) {
    return this.usersService.getPublicProfile(id)
  }

  @Public()
  @Get(":id/recipes")
  getUserRecipes(
    @Param("id") id: string,
    @Query("skip") skip?: string,
    @Query("limit") limit?: string
  ) {
    return this.usersService.getUserRecipes(
      id,
      skip ? parseInt(skip, 10) : 0,
      limit ? parseInt(limit, 10) : 20
    )
  }

  @Patch("me")
  updateProfile(
    @CurrentUser("sub") userId: string,
    @Body() dto: UpdateProfileDto
  ) {
    return this.usersService.updateProfile(userId, dto)
  }

  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Patch("me/email")
  changeEmail(@CurrentUser("sub") userId: string, @Body() dto: ChangeEmailDto) {
    return this.usersService.changeEmail(userId, dto)
  }

  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Patch("me/password")
  async changePassword(
    @CurrentUser("sub") userId: string,
    @Body() dto: ChangePasswordDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.usersService.changePassword(userId, dto)
    const tokens = await this.authService.renewSession(userId)
    setAuthCookies(res, tokens.accessToken)
    setRefreshCookie(res, tokens.refreshToken)
    return result
  }
}
