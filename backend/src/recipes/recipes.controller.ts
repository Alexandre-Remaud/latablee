import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ForbiddenException,
  Res
} from "@nestjs/common"
import type { Response } from "express"
import { ConfigService } from "@nestjs/config"
import { RecipesService } from "./recipes.service"
import { CreateRecipeDto } from "./dto/create-recipe.dto"
import { UpdateRecipeDto } from "./dto/update-recipe.dto"
import { Public } from "../auth/decorators/public.decorator"
import { CurrentUser } from "../auth/decorators/current-user.decorator"
import { Role } from "../auth/role.enum"
import { escapeHtml } from "../common/page-metadata"
import { recipeMetadata } from "./recipe-metadata"
import { normalizeTags } from "../tags/normalize-tags"
import { toNumber } from "../common/to-number"

@Controller("recipes")
export class RecipesController {
  constructor(
    private readonly recipesService: RecipesService,
    private readonly configService: ConfigService
  ) {}

  @Public()
  @Get()
  findAll(
    @Query("category") category?: string,
    @Query("search") search?: string,
    @Query("skip") skip?: string,
    @Query("limit") limit?: string,
    @Query("tags") tagsParam?: string | string[],
    @CurrentUser("sub") userId?: string,
    @Query("sort") sort?: string
  ) {
    const tags = tagsParam
      ? normalizeTags(String(tagsParam).split(","))
      : undefined
    return this.recipesService.findAll(
      category,
      search,
      toNumber(skip, 0),
      toNumber(limit, 20),
      userId,
      tags,
      sort
    )
  }

  @Public()
  @Get(":id/og")
  async getOpenGraph(@Param("id") id: string, @Res() res: Response) {
    const recipe = await this.recipesService.findOne(id)
    const url = `${this.configService.get<string>("FRONTEND_URL")}/recipes/${id}`
    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8" />
${recipeMetadata(recipe, url)}
<meta http-equiv="refresh" content="0;url=${escapeHtml(url)}" />
</head>
<body>
<p>Redirection vers <a href="${escapeHtml(url)}">${escapeHtml(recipe.title)}</a>...</p>
</body>
</html>`

    res.setHeader("Content-Type", "text/html; charset=utf-8")
    res.setHeader("Cache-Control", "public, max-age=3600")
    res.send(html)
  }

  @Public()
  @Get(":id")
  findOne(@Param("id") id: string, @CurrentUser("sub") userId?: string) {
    return this.recipesService.findOne(id, userId)
  }

  @Post()
  create(
    @Body() createRecipeDto: CreateRecipeDto,
    @CurrentUser("sub") userId: string
  ) {
    return this.recipesService.create(createRecipeDto, userId)
  }

  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body() updateRecipeDto: UpdateRecipeDto,
    @CurrentUser("sub") userId: string,
    @CurrentUser("role") role: Role
  ) {
    const recipe = await this.recipesService.findOne(id, userId)
    if (recipe.userId.toString() !== userId && role !== Role.ADMIN) {
      throw new ForbiddenException(
        "Vous ne pouvez modifier que vos propres recettes"
      )
    }
    return this.recipesService.update(id, updateRecipeDto)
  }

  @Delete(":id")
  async remove(
    @Param("id") id: string,
    @CurrentUser("sub") userId: string,
    @CurrentUser("role") role: Role
  ) {
    const recipe = await this.recipesService.findOne(id, userId)
    if (recipe.userId.toString() !== userId && role !== Role.ADMIN) {
      throw new ForbiddenException(
        "Vous ne pouvez supprimer que vos propres recettes"
      )
    }
    return this.recipesService.remove(id)
  }
}
