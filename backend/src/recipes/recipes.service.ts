import {
  Injectable,
  NotFoundException,
  BadRequestException,
  UnauthorizedException
} from "@nestjs/common"
import { CreateRecipeDto } from "./dto/create-recipe.dto"
import { UpdateRecipeDto } from "./dto/update-recipe.dto"
import { InjectModel } from "@nestjs/mongoose"
import { Model, isValidObjectId, Types } from "mongoose"
import { PUBLISHED, Recipe } from "./entities/recipe.entity"
import { UploadService } from "../upload/upload.service"
import { FavoritesService } from "../favorites/favorites.service"
import { ReviewsService } from "../reviews/reviews.service"
import { normalizeTags } from "../tags/normalize-tags"

const ALLOWED_UPDATE_FIELDS = [
  "title",
  "description",
  "ingredients",
  "steps",
  "imageUrl",
  "imageThumbnailUrl",
  "imageMediumUrl",
  "imagePublicId",
  "prepTime",
  "cookTime",
  "servings",
  "difficulty",
  "category",
  "tags",
  "isDraft"
]

// `_id` keeps the order stable from one page to the next
const BY_DATE = { createdAt: -1, _id: -1 } as const
const BY_RATING = { averageRating: -1, ratingsCount: -1, ...BY_DATE } as const

@Injectable()
export class RecipesService {
  constructor(
    @InjectModel(Recipe.name) private recipeModel: Model<Recipe>,
    private readonly uploadService: UploadService,
    private readonly favoritesService: FavoritesService,
    private readonly reviewsService: ReviewsService
  ) {}

  private validateObjectId(id: string): void {
    if (!isValidObjectId(id)) {
      throw new BadRequestException("Format d'identifiant invalide")
    }
  }

  private sanitizeUpdateDto(dto: UpdateRecipeDto): Partial<CreateRecipeDto> {
    const sanitized: Partial<CreateRecipeDto> = {}
    for (const key of ALLOWED_UPDATE_FIELDS) {
      if (key in dto) {
        ;(sanitized as Record<string, unknown>)[key] = (
          dto as Record<string, unknown>
        )[key]
      }
    }
    return sanitized
  }

  private assertComplete(
    recipe: Pick<CreateRecipeDto, "description" | "ingredients" | "steps">
  ): void {
    const missing = [
      !recipe.description?.trim() && "une description",
      !recipe.ingredients?.length && "un ingrédient",
      !recipe.steps?.length && "une étape"
    ].filter(Boolean)
    if (missing.length) {
      throw new BadRequestException(
        `Pour publier la recette, ajoutez ${missing.join(", ")}`
      )
    }
  }

  private assertStepIngredientsExist({
    ingredients,
    steps
  }: Pick<CreateRecipeDto, "ingredients" | "steps">): void {
    const isMissing = steps?.some((step) =>
      step.ingredients?.some(({ ingredient }) => !ingredients?.[ingredient])
    )
    if (isMissing) {
      throw new BadRequestException(
        "Une étape utilise un ingrédient qui n'est pas dans la recette"
      )
    }
  }

  async create(createRecipeDto: CreateRecipeDto, userId: string) {
    this.assertStepIngredientsExist(createRecipeDto)
    if (!createRecipeDto.isDraft) this.assertComplete(createRecipeDto)
    return this.recipeModel.create({
      ...createRecipeDto,
      tags: normalizeTags(createRecipeDto.tags ?? []),
      userId: new Types.ObjectId(userId)
    })
  }

  async findAll(
    category?: string,
    search?: string,
    skip = 0,
    limit = 20,
    userId?: string,
    tags?: string[],
    sort?: string
  ) {
    const safeSkip = Math.max(0, skip)
    const safeLimit = Math.min(Math.max(1, limit), 100)

    const filter: Record<string, unknown> = { ...PUBLISHED }
    if (category) filter.category = String(category)
    if (search) {
      const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      filter.title = { $regex: escaped, $options: "i" }
    }
    if (tags?.length) filter.tags = { $in: tags }
    const [data, total] = await Promise.all([
      this.recipeModel
        .find(filter)
        .sort(sort === "rating" ? BY_RATING : BY_DATE)
        .skip(safeSkip)
        .limit(safeLimit)
        .exec(),
      this.recipeModel.countDocuments(filter)
    ])

    const { counts, mine } = await this.favoritesService.getFavoritesOf(
      data.map((recipe) => recipe._id),
      userId
    )
    const enriched = data.map((recipe) => {
      const id = recipe._id.toString()
      return {
        ...recipe.toObject(),
        favoritesCount: counts.get(id) ?? 0,
        isFavorited: mine.has(id)
      }
    })

    return { data: enriched, total }
  }

  // Every public recipe, for the search engines
  async findAllForSitemap() {
    return this.recipeModel
      .find(PUBLISHED)
      .select("category updatedAt")
      .sort(BY_DATE)
      .lean()
      .exec()
  }

  async findOne(id: string, userId?: string) {
    this.validateObjectId(id)
    const recipe = await this.recipeModel.findById(id).exec()
    if (!recipe) {
      throw new NotFoundException("Recette introuvable")
    }
    if (recipe.isDraft) {
      // The website renews an expired session on this answer
      if (!userId) {
        throw new UnauthorizedException("Connectez-vous pour voir ce brouillon")
      }
      if (recipe.userId.toString() !== userId) {
        throw new NotFoundException("Recette introuvable")
      }
    }

    const favoritesCount = await this.favoritesService.getFavoritesCount(id)
    const isFavorited = userId
      ? await this.favoritesService.isFavorited(userId, id)
      : false

    const recipeObj = recipe.toObject()
    return { ...recipeObj, favoritesCount, isFavorited }
  }

  async update(id: string, updateRecipeDto: UpdateRecipeDto) {
    this.validateObjectId(id)
    const sanitized = this.sanitizeUpdateDto(updateRecipeDto)
    if (sanitized.tags !== undefined) {
      sanitized.tags = normalizeTags(sanitized.tags ?? [])
    }
    const recipe = await this.recipeModel.findById(id).exec()
    if (!recipe) {
      throw new NotFoundException("Recette introuvable")
    }
    const previousImageId = recipe.imagePublicId
    const wasDraft = recipe.isDraft ?? false
    if (sanitized.isDraft && !wasDraft) {
      // It may be in the favorites or the collections of other people
      throw new BadRequestException(
        "Une recette publiée ne peut pas redevenir un brouillon"
      )
    }
    Object.assign(recipe, sanitized)
    this.assertStepIngredientsExist(recipe)
    if (!recipe.isDraft) this.assertComplete(recipe)
    if (wasDraft && !recipe.isDraft) {
      // The latest recipes come first: it is new to everyone else
      recipe.set("createdAt", new Date(), { overwriteImmutable: true })
    }
    await recipe.save()

    if (previousImageId && previousImageId !== recipe.imagePublicId) {
      await this.uploadService.deleteOwnedImage(
        previousImageId,
        recipe.userId.toString()
      )
    }
    return recipe
  }

  async remove(id: string) {
    this.validateObjectId(id)
    const recipe = await this.recipeModel.findByIdAndDelete(id).exec()
    if (!recipe) {
      throw new NotFoundException("Recette introuvable")
    }
    if (recipe.imagePublicId) {
      await this.uploadService.deleteOwnedImage(
        recipe.imagePublicId,
        recipe.userId.toString()
      )
    }
    await this.favoritesService.deleteByRecipeId(id)
    await this.reviewsService.deleteByRecipeId(id)
    return recipe
  }
}
