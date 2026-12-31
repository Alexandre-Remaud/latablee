import { Test } from "@nestjs/testing"
import { getModelToken } from "@nestjs/mongoose"
import { BadRequestException, NotFoundException } from "@nestjs/common"
import { Types } from "mongoose"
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
import { AdminService } from "./admin.service"

const ADMIN_ID = new Types.ObjectId().toString()
const USER_ID = new Types.ObjectId().toString()

function query(result: unknown) {
  const chain: Record<string, jest.Mock> = {}
  for (const method of ["sort", "skip", "limit", "select", "lean"]) {
    chain[method] = jest.fn().mockReturnValue(chain)
  }
  chain.exec = jest.fn().mockResolvedValue(result)
  return chain
}

describe("AdminService", () => {
  let service: AdminService
  const userModel = {
    find: jest.fn(),
    countDocuments: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    exists: jest.fn(),
    deleteOne: jest.fn()
  }
  const recipeModel = {
    find: jest.fn(),
    aggregate: jest.fn(),
    distinct: jest.fn()
  }
  const owned = {
    favorites: { deleteMany: jest.fn() },
    collections: { deleteMany: jest.fn() },
    shoppingLists: { deleteMany: jest.fn() },
    mealPlans: { deleteMany: jest.fn() }
  }
  const authService = { logout: jest.fn() }
  const recipesService = { remove: jest.fn() }
  const reviewsService = { deleteByUserId: jest.fn(), deleteReview: jest.fn() }
  const uploadService = { deleteByOwner: jest.fn() }

  beforeEach(async () => {
    jest.resetAllMocks()
    const module = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: getModelToken(User.name), useValue: userModel },
        { provide: getModelToken(Recipe.name), useValue: recipeModel },
        { provide: getModelToken(Review.name), useValue: {} },
        { provide: getModelToken(Favorite.name), useValue: owned.favorites },
        {
          provide: getModelToken(Collection.name),
          useValue: owned.collections
        },
        {
          provide: getModelToken(ShoppingList.name),
          useValue: owned.shoppingLists
        },
        { provide: getModelToken(MealPlan.name), useValue: owned.mealPlans },
        { provide: AuthService, useValue: authService },
        { provide: RecipesService, useValue: recipesService },
        { provide: ReviewsService, useValue: reviewsService },
        { provide: UploadService, useValue: uploadService }
      ]
    }).compile()
    service = module.get(AdminService)
  })

  describe("getUsers", () => {
    it("should escape the search, never select the password and count recipes", async () => {
      const _id = new Types.ObjectId()
      const users = query([{ _id, name: "Alice" }])
      userModel.find.mockReturnValue(users)
      userModel.countDocuments.mockResolvedValue(1)
      recipeModel.aggregate.mockReturnValue(query([{ _id, count: 3 }]))

      const result = await service.getUsers({ search: "a.b", role: Role.USER })

      expect(userModel.find).toHaveBeenCalledWith({
        role: { $eq: Role.USER },
        $or: [
          { name: { $regex: "a\\.b", $options: "i" } },
          { email: { $regex: "a\\.b", $options: "i" } }
        ]
      })
      expect(users.select).toHaveBeenCalledWith("name email role createdAt")
      expect(result).toEqual({
        data: [{ _id, name: "Alice", recipesCount: 3 }],
        total: 1
      })
    })
  })

  describe("updateRole", () => {
    it("should refuse to change the admin's own role", async () => {
      await expect(
        service.updateRole(ADMIN_ID, ADMIN_ID, Role.USER)
      ).rejects.toThrow(BadRequestException)
      expect(userModel.findByIdAndUpdate).not.toHaveBeenCalled()
    })

    it("should throw when the user does not exist", async () => {
      userModel.findByIdAndUpdate.mockReturnValue(query(null))
      await expect(
        service.updateRole(ADMIN_ID, USER_ID, Role.ADMIN)
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe("deleteUser", () => {
    it("should refuse to delete the admin's own account", async () => {
      await expect(service.deleteUser(ADMIN_ID, ADMIN_ID)).rejects.toThrow(
        BadRequestException
      )
      expect(userModel.deleteOne).not.toHaveBeenCalled()
    })

    it("should reject an unknown or invalid id", async () => {
      userModel.exists.mockResolvedValue(null)
      await expect(service.deleteUser(ADMIN_ID, USER_ID)).rejects.toThrow(
        NotFoundException
      )
      await expect(service.deleteUser(ADMIN_ID, "nope")).rejects.toThrow(
        BadRequestException
      )
    })

    it("should delete everything the user owns, and the user last", async () => {
      const recipeId = new Types.ObjectId()
      const recipes = {
        select: () => ({ lean: () => Promise.resolve([{ _id: recipeId }]) })
      }
      userModel.exists.mockResolvedValue({ _id: USER_ID })
      recipeModel.find.mockReturnValue(recipes)
      recipeModel.distinct.mockResolvedValue(["used"])

      await service.deleteUser(ADMIN_ID, USER_ID)

      expect(recipesService.remove).toHaveBeenCalledWith(recipeId.toString())
      expect(reviewsService.deleteByUserId).toHaveBeenCalledWith(USER_ID)
      for (const model of Object.values(owned)) {
        expect(model.deleteMany).toHaveBeenCalledWith({
          userId: new Types.ObjectId(USER_ID)
        })
      }
      expect(uploadService.deleteByOwner).toHaveBeenCalledWith(USER_ID, [
        "used"
      ])
      expect(authService.logout).toHaveBeenCalledWith(USER_ID)
      expect(userModel.deleteOne).toHaveBeenCalledWith({ _id: USER_ID })
    })

    it("should keep the account when a step fails", async () => {
      userModel.exists.mockResolvedValue({ _id: USER_ID })
      recipeModel.find.mockReturnValue({
        select: () => ({ lean: () => Promise.resolve([]) })
      })
      reviewsService.deleteByUserId.mockRejectedValue(new Error("down"))

      await expect(service.deleteUser(ADMIN_ID, USER_ID)).rejects.toThrow()
      expect(userModel.deleteOne).not.toHaveBeenCalled()
    })
  })
})
