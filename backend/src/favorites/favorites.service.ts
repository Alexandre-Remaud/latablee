import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException
} from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model, Types, isValidObjectId } from "mongoose"
import { Favorite } from "./entities/favorite.entity"
import { PUBLISHED, Recipe } from "../recipes/entities/recipe.entity"

@Injectable()
export class FavoritesService {
  constructor(
    @InjectModel(Favorite.name) private favoriteModel: Model<Favorite>,
    @InjectModel(Recipe.name) private recipeModel: Model<Recipe>
  ) {}

  private validateObjectId(id: string): void {
    if (!isValidObjectId(id)) {
      throw new BadRequestException("Format d'identifiant invalide")
    }
  }

  async addFavorite(userId: string, recipeId: string) {
    this.validateObjectId(recipeId)
    const recipe = await this.recipeModel
      .findOne({ ...PUBLISHED, _id: recipeId })
      .exec()
    if (!recipe) {
      throw new NotFoundException("Recette introuvable")
    }

    const existing = await this.favoriteModel
      .findOne({
        userId: new Types.ObjectId(userId),
        recipeId: new Types.ObjectId(recipeId)
      })
      .exec()

    if (existing) {
      throw new ConflictException("Cette recette est déjà dans vos favoris")
    }

    await this.favoriteModel.create({
      userId: new Types.ObjectId(userId),
      recipeId: new Types.ObjectId(recipeId)
    })

    const favoritesCount = await this.favoriteModel.countDocuments({
      recipeId: new Types.ObjectId(recipeId)
    })

    return { favorited: true, favoritesCount }
  }

  async removeFavorite(userId: string, recipeId: string) {
    this.validateObjectId(recipeId)
    const recipe = await this.recipeModel.findById(recipeId).exec()
    if (!recipe) {
      throw new NotFoundException("Recette introuvable")
    }

    const deleted = await this.favoriteModel
      .findOneAndDelete({
        userId: new Types.ObjectId(userId),
        recipeId: new Types.ObjectId(recipeId)
      })
      .exec()

    if (!deleted) {
      throw new NotFoundException("Cette recette n'est pas dans vos favoris")
    }

    const favoritesCount = await this.favoriteModel.countDocuments({
      recipeId: new Types.ObjectId(recipeId)
    })

    return { favorited: false, favoritesCount }
  }

  async getUserFavorites(userId: string, skip = 0, limit = 20) {
    const safeSkip = Math.max(0, skip)
    const safeLimit = Math.min(Math.max(1, limit), 100)

    const filter = { userId: new Types.ObjectId(userId) }

    const [favorites, total] = await Promise.all([
      this.favoriteModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(safeSkip)
        .limit(safeLimit)
        .exec(),
      this.favoriteModel.countDocuments(filter)
    ])

    const recipeIds = favorites.map((f) => f.recipeId)
    const recipes = await this.recipeModel
      .find({ _id: { $in: recipeIds } })
      .exec()

    const recipeMap = new Map(recipes.map((r) => [r._id.toString(), r]))
    const orderedRecipes = recipeIds
      .map((id) => recipeMap.get(id.toString()))
      .filter(Boolean)

    return { data: orderedRecipes, total }
  }

  async getFavoritesCount(recipeId: string): Promise<number> {
    this.validateObjectId(recipeId)
    return this.favoriteModel.countDocuments({
      recipeId: new Types.ObjectId(recipeId)
    })
  }

  // For a list of recipes, in two queries whatever its length
  async getFavoritesOf(
    recipeIds: Types.ObjectId[],
    userId?: string
  ): Promise<{ counts: Map<string, number>; mine: Set<string> }> {
    const [counts, mine] = await Promise.all([
      this.favoriteModel
        .aggregate<{ _id: Types.ObjectId; count: number }>([
          { $match: { recipeId: { $in: recipeIds } } },
          { $group: { _id: "$recipeId", count: { $sum: 1 } } }
        ])
        .exec(),
      userId
        ? this.favoriteModel
            .distinct("recipeId", {
              userId: new Types.ObjectId(userId),
              recipeId: { $in: recipeIds }
            })
            .exec()
        : []
    ])
    return {
      counts: new Map(counts.map(({ _id, count }) => [_id.toString(), count])),
      mine: new Set(mine.map(String))
    }
  }

  async isFavorited(
    userId: string | undefined,
    recipeId: string
  ): Promise<boolean> {
    if (!userId) return false
    this.validateObjectId(recipeId)
    const favorite = await this.favoriteModel
      .findOne({
        userId: new Types.ObjectId(userId),
        recipeId: new Types.ObjectId(recipeId)
      })
      .exec()
    return !!favorite
  }

  async deleteByRecipeId(recipeId: string): Promise<void> {
    this.validateObjectId(recipeId)
    await this.favoriteModel
      .deleteMany({ recipeId: new Types.ObjectId(recipeId) })
      .exec()
  }
}
