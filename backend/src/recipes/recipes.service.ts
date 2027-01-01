import {
  Injectable,
  NotFoundException,
  BadRequestException
} from "@nestjs/common"
import { CreateRecipeDto } from "./dto/create-recipe.dto"
import { UpdateRecipeDto } from "./dto/update-recipe.dto"
import { InjectModel } from "@nestjs/mongoose"
import { Model, isValidObjectId, Types } from "mongoose"
import { Recipe } from "./entities/recipe.entity"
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
  "tags"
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

  async create(createRecipeDto: CreateRecipeDto, userId: string) {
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

    const filter: Record<string, unknown> = {}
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
      .find()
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
    Object.assign(recipe, sanitized)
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
