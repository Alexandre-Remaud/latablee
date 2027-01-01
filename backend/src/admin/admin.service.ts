import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model, Types, isValidObjectId } from "mongoose"
import { AuthService } from "../auth/auth.service"
import { Role } from "../auth/role.enum"
import { Collection } from "../collections/entities/collection.entity"
import { Favorite } from "../favorites/entities/favorite.entity"
import { MealPlan } from "../meal-plans/entities/meal-plan.entity"
import { Recipe } from "../recipes/entities/recipe.entity"
import { RecipesService } from "../recipes/recipes.service"
import { Review } from "../reviews/entities/review.entity"
import { ReviewsService } from "../reviews/reviews.service"
import { ShoppingList } from "../shopping-lists/entities/shopping-list.entity"
import { UploadService } from "../upload/upload.service"
import { User } from "../users/entities/user.entity"
import { ListUsersDto } from "./dto/list-users.dto"
import { PageDto } from "./dto/page.dto"

const DAY_MS = 24 * 60 * 60 * 1000
const TOP_SIZE = 10
const DEFAULT_LIMIT = 20
// Never select the password
const USER_FIELDS = "name email role createdAt"

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Recipe.name) private recipeModel: Model<Recipe>,
    @InjectModel(Review.name) private reviewModel: Model<Review>,
    @InjectModel(Favorite.name) private favoriteModel: Model<Favorite>,
    @InjectModel(Collection.name) private collectionModel: Model<Collection>,
    @InjectModel(ShoppingList.name)
    private shoppingListModel: Model<ShoppingList>,
    @InjectModel(MealPlan.name) private mealPlanModel: Model<MealPlan>,
    private readonly authService: AuthService,
    private readonly recipesService: RecipesService,
    private readonly reviewsService: ReviewsService,
    private readonly uploadService: UploadService
  ) {}

  async getStats() {
    const since = (days: number) => ({
      createdAt: { $gte: new Date(Date.now() - days * DAY_MS) }
    })

    const [
      usersCount,
      recipesCount,
      reviewsCount,
      newUsersThisWeek,
      newUsersThisMonth,
      newRecipesThisWeek,
      newRecipesThisMonth,
      topRatedRecipes,
      topFavoritedRecipes
    ] = await Promise.all([
      this.userModel.countDocuments(),
      this.recipeModel.countDocuments(),
      this.reviewModel.countDocuments(),
      this.userModel.countDocuments(since(7)),
      this.userModel.countDocuments(since(30)),
      this.recipeModel.countDocuments(since(7)),
      this.recipeModel.countDocuments(since(30)),
      this.recipeModel
        .find({ ratingsCount: { $gt: 0 } })
        .sort({ averageRating: -1, ratingsCount: -1 })
        .limit(TOP_SIZE)
        .select("title averageRating ratingsCount")
        .lean()
        .exec(),
      this.getTopFavoritedRecipes()
    ])

    return {
      usersCount,
      recipesCount,
      reviewsCount,
      newUsersThisWeek,
      newUsersThisMonth,
      newRecipesThisWeek,
      newRecipesThisMonth,
      topRatedRecipes,
      topFavoritedRecipes
    }
  }

  async getUsers({
    search,
    role,
    skip = 0,
    limit = DEFAULT_LIMIT
  }: ListUsersDto) {
    const filter: Record<string, unknown> = {}
    if (role) filter.role = { $eq: role }
    if (search?.trim()) {
      const $regex = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      filter.$or = [
        { name: { $regex, $options: "i" } },
        { email: { $regex, $options: "i" } }
      ]
    }

    const [users, total] = await Promise.all([
      this.userModel
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .select(USER_FIELDS)
        .lean()
        .exec(),
      this.userModel.countDocuments(filter)
    ])

    const counts = await this.recipeModel
      .aggregate<{ _id: Types.ObjectId; count: number }>([
        { $match: { userId: { $in: users.map((user) => user._id) } } },
        { $group: { _id: "$userId", count: { $sum: 1 } } }
      ])
      .exec()
    const countByUser = new Map(
      counts.map(({ _id, count }) => [_id.toString(), count])
    )

    return {
      data: users.map((user) => ({
        ...user,
        recipesCount: countByUser.get(user._id.toString()) ?? 0
      })),
      total
    }
  }

  async updateRole(adminId: string, userId: string, role: Role) {
    this.validateObjectId(userId)
    if (userId === adminId) {
      throw new BadRequestException(
        "Vous ne pouvez pas modifier votre propre rôle"
      )
    }

    const user = await this.userModel
      .findByIdAndUpdate(
        userId,
        { $set: { role } },
        { returnDocument: "after" }
      )
      .select(USER_FIELDS)
      .lean()
      .exec()
    if (!user) {
      throw new NotFoundException("Utilisateur non trouvé")
    }
    return user
  }

  async deleteUser(adminId: string, userId: string) {
    this.validateObjectId(userId)
    if (userId === adminId) {
      throw new BadRequestException(
        "Vous ne pouvez pas supprimer votre propre compte"
      )
    }
    if (!(await this.userModel.exists({ _id: userId }))) {
      throw new NotFoundException("Utilisateur non trouvé")
    }

    const owner = { userId: new Types.ObjectId(userId) }
    const recipes = await this.recipeModel.find(owner).select("_id").lean()
    for (const recipe of recipes) {
      await this.recipesService.remove(recipe._id.toString())
    }
    await this.reviewsService.deleteByUserId(userId)
    await Promise.all([
      this.favoriteModel.deleteMany(owner),
      this.collectionModel.deleteMany(owner),
      this.shoppingListModel.deleteMany(owner),
      this.mealPlanModel.deleteMany(owner)
    ])
    // An admin may have illustrated someone else's recipe
    const usedImages = await this.recipeModel.distinct("imagePublicId")
    await this.uploadService.deleteByOwner(userId, usedImages)
    await this.authService.logout(userId)
    // Last, so that a failed deletion can be started again
    await this.userModel.deleteOne({ _id: userId })

    return { message: "Utilisateur supprimé" }
  }

  async getReviews({ skip = 0, limit = DEFAULT_LIMIT }: PageDto) {
    const [reviews, total] = await Promise.all([
      this.reviewModel
        .find()
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.reviewModel.countDocuments()
    ])

    const [users, recipes] = await Promise.all([
      this.userModel
        .find({ _id: { $in: reviews.map((review) => review.userId) } })
        .select("name")
        .lean()
        .exec(),
      this.recipeModel
        .find({ _id: { $in: reviews.map((review) => review.recipeId) } })
        .select("title")
        .lean()
        .exec()
    ])
    const userById = new Map(users.map((user) => [user._id.toString(), user]))
    const recipeById = new Map(
      recipes.map((recipe) => [recipe._id.toString(), recipe])
    )

    return {
      data: reviews.map(({ _id, userId, recipeId, ...review }) => ({
        _id,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
        user: userById.get(userId.toString()),
        recipe: recipeById.get(recipeId.toString())
      })),
      total
    }
  }

  async deleteReview(adminId: string, reviewId: string) {
    await this.reviewsService.deleteReview(adminId, Role.ADMIN, reviewId)
    return { message: "Avis supprimé" }
  }

  private getTopFavoritedRecipes() {
    return this.favoriteModel
      .aggregate<{
        _id: Types.ObjectId
        title: string
        favoritesCount: number
      }>([
        { $group: { _id: "$recipeId", favoritesCount: { $sum: 1 } } },
        { $sort: { favoritesCount: -1, _id: 1 } },
        {
          $lookup: {
            from: this.recipeModel.collection.name,
            localField: "_id",
            foreignField: "_id",
            as: "recipe"
          }
        },
        { $unwind: "$recipe" },
        { $limit: TOP_SIZE },
        { $project: { favoritesCount: 1, title: "$recipe.title" } }
      ])
      .exec()
  }

  private validateObjectId(id: string) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException("Format d'identifiant invalide")
    }
  }
}
