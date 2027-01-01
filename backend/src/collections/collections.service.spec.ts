import { Test, TestingModule } from "@nestjs/testing"
import { getModelToken } from "@nestjs/mongoose"
import {
  BadRequestException,
  NotFoundException,
  ConflictException,
  ForbiddenException
} from "@nestjs/common"
import { Types } from "mongoose"
import { CollectionsService } from "./collections.service"
import { Collection } from "./entities/collection.entity"
import { Recipe } from "../recipes/entities/recipe.entity"
import { User } from "../users/entities/user.entity"

const USER_ID = "507f1f77bcf86cd799439011"
const OTHER_ID = "507f1f77bcf86cd799439099"
const RECIPE_ID = "507f1f77bcf86cd799439012"
const COLL_ID = "507f1f77bcf86cd799439013"

const mockCollection = {
  _id: new Types.ObjectId(COLL_ID),
  userId: new Types.ObjectId(USER_ID),
  name: "Ma collection",
  description: undefined,
  isPublic: false,
  recipeIds: [],
  coverImage: undefined,
  save: jest.fn().mockResolvedValue(undefined),
  toObject: jest.fn().mockReturnThis()
}

const mockRecipe = { _id: new Types.ObjectId(RECIPE_ID) }

const mockCollectionModel = {
  create: jest.fn(),
  findById: jest.fn(),
  find: jest.fn(),
  countDocuments: jest.fn(),
  findByIdAndDelete: jest.fn()
}

const mockRecipeModel = {
  findOne: jest.fn(),
  findById: jest.fn(),
  find: jest.fn(),
  distinct: jest.fn()
}

const mockUserModel = { find: jest.fn() }

describe("CollectionsService", () => {
  let service: CollectionsService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CollectionsService,
        {
          provide: getModelToken(Collection.name),
          useValue: mockCollectionModel
        },
        { provide: getModelToken(Recipe.name), useValue: mockRecipeModel },
        { provide: getModelToken(User.name), useValue: mockUserModel }
      ]
    }).compile()
    service = module.get<CollectionsService>(CollectionsService)
    jest.clearAllMocks()
  })

  describe("create", () => {
    it("should create and return a collection", async () => {
      mockCollectionModel.create.mockResolvedValue(mockCollection)
      const result = await service.create(USER_ID, { name: "Ma collection" })
      expect(mockCollectionModel.create).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Ma collection" })
      )
      expect(result).toBe(mockCollection)
    })
  })

  describe("findMine", () => {
    it("counts the existing recipes, and uses the first photo as the cover", async () => {
      const deletedId = new Types.ObjectId(OTHER_ID)
      const collection = {
        ...mockCollection,
        recipeIds: [deletedId, mockRecipe._id]
      }
      mockCollectionModel.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        exec: jest
          .fn()
          .mockResolvedValue([{ ...collection, toObject: () => collection }])
      })
      mockCollectionModel.countDocuments.mockResolvedValue(1)
      mockRecipeModel.find.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        exec: jest
          .fn()
          .mockResolvedValue([{ ...mockRecipe, imageMediumUrl: "photo.jpg" }])
      })

      const result = await service.findMine(USER_ID, 0, 20)

      expect(result.total).toBe(1)
      expect(result.data[0]).toMatchObject({
        name: "Ma collection",
        recipeIds: [mockRecipe._id],
        coverImage: "photo.jpg"
      })
    })
  })

  describe("findAllForSitemap", () => {
    it("lists only the public collections with a recipe", async () => {
      mockCollectionModel.find.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([mockCollection])
      })

      expect(await service.findAllForSitemap()).toEqual([mockCollection])
      expect(mockCollectionModel.find).toHaveBeenCalledWith({
        isPublic: true,
        "recipeIds.0": { $exists: true }
      })
    })
  })

  describe("findPublic", () => {
    const query = (result: unknown[]) => ({
      select: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(result)
    })

    beforeEach(() => {
      const collection = {
        ...mockCollection,
        isPublic: true,
        recipeIds: [mockRecipe._id]
      }
      mockRecipeModel.distinct.mockReturnValue({
        exec: jest.fn().mockResolvedValue([mockRecipe._id])
      })
      mockRecipeModel.find.mockReturnValue(
        query([{ ...mockRecipe, imageMediumUrl: "photo.jpg" }])
      )
      mockCollectionModel.find.mockReturnValue(
        query([{ ...collection, toObject: () => collection }])
      )
      mockCollectionModel.countDocuments.mockResolvedValue(1)
      mockUserModel.find.mockReturnValue(
        query([{ _id: new Types.ObjectId(USER_ID), name: "Carole" }])
      )
    })

    it("lists the public collections that have a recipe, with their author", async () => {
      const result = await service.findPublic()

      const filter = { isPublic: true, recipeIds: { $in: [mockRecipe._id] } }
      // A collection with nothing but drafts has nothing to show
      expect(mockRecipeModel.distinct).toHaveBeenCalledWith("_id", {
        isDraft: { $ne: true }
      })
      expect(mockCollectionModel.find).toHaveBeenCalledWith(filter)
      expect(mockCollectionModel.countDocuments).toHaveBeenCalledWith(filter)
      expect(result.total).toBe(1)
      expect(result.data[0]).toMatchObject({
        name: "Ma collection",
        coverImage: "photo.jpg",
        authorName: "Carole"
      })
    })

    it("searches the name as plain text", async () => {
      await service.findPublic(" noël (2026) ")

      expect(mockCollectionModel.find).toHaveBeenCalledWith(
        expect.objectContaining({
          name: { $regex: "noël \\(2026\\)", $options: "i" }
        })
      )
    })

    it("never returns more than 100 collections", async () => {
      await service.findPublic(undefined, -5, 1000)

      const { skip, limit } = mockCollectionModel.find.mock.results[0]
        .value as ReturnType<typeof query>
      expect(skip).toHaveBeenCalledWith(0)
      expect(limit).toHaveBeenCalledWith(100)
    })
  })

  describe("findOne", () => {
    it("should return collection with recipes if public", async () => {
      mockCollectionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          ...mockCollection,
          isPublic: true,
          toObject: jest
            .fn()
            .mockReturnValue({ ...mockCollection, isPublic: true })
        })
      })
      mockRecipeModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([mockRecipe])
      })
      const result = await service.findOne(COLL_ID, undefined)
      expect(result).toHaveProperty("recipes")
      expect(result.name).toBe("Ma collection")
    })

    it("should throw 403 if private and not owner", async () => {
      mockCollectionModel.findById.mockReturnValue({
        exec: jest
          .fn()
          .mockResolvedValue({ ...mockCollection, isPublic: false })
      })
      await expect(service.findOne(COLL_ID, OTHER_ID)).rejects.toThrow(
        ForbiddenException
      )
    })

    it("should throw 404 if not found", async () => {
      mockCollectionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null)
      })
      await expect(service.findOne(COLL_ID, USER_ID)).rejects.toThrow(
        NotFoundException
      )
    })
  })

  describe("update", () => {
    it("should throw 403 if not owner", async () => {
      mockCollectionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockCollection)
      })
      await expect(
        service.update(COLL_ID, OTHER_ID, { name: "X" })
      ).rejects.toThrow(ForbiddenException)
    })

    it("should update fields and save collection", async () => {
      const saveMock = jest.fn().mockResolvedValue(undefined)
      const mutableCollection = {
        ...mockCollection,
        userId: new Types.ObjectId(USER_ID),
        save: saveMock
      }
      mockCollectionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mutableCollection)
      })
      const result = await service.update(COLL_ID, USER_ID, {
        name: "Nouveau nom"
      })
      expect(saveMock).toHaveBeenCalled()
      expect(result.name).toBe("Nouveau nom")
    })
  })

  describe("remove", () => {
    it("should throw 403 if not owner", async () => {
      mockCollectionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockCollection)
      })
      await expect(service.remove(COLL_ID, OTHER_ID)).rejects.toThrow(
        ForbiddenException
      )
    })

    it("should delete collection and return { deleted: true }", async () => {
      mockCollectionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockCollection)
      })
      mockCollectionModel.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockCollection)
      })
      const result = await service.remove(COLL_ID, USER_ID)
      expect(mockCollectionModel.findByIdAndDelete).toHaveBeenCalledWith(
        new Types.ObjectId(COLL_ID)
      )
      expect(result).toEqual({ deleted: true })
    })
  })

  describe("addRecipe", () => {
    it("should add recipe and return collection detail", async () => {
      const saveMock = jest.fn().mockResolvedValue(undefined)
      const mutableCollection = {
        ...mockCollection,
        recipeIds: [],
        save: saveMock,
        toObject: jest
          .fn()
          .mockReturnValue({ ...mockCollection, recipeIds: [] })
      }
      mockCollectionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mutableCollection)
      })
      mockRecipeModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockRecipe)
      })
      mockRecipeModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([mockRecipe])
      })
      const result = await service.addRecipe(COLL_ID, USER_ID, RECIPE_ID)
      expect(saveMock).toHaveBeenCalled()
      expect(result).toHaveProperty("recipes")
    })

    it("should throw 403 if not owner", async () => {
      mockCollectionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockCollection)
      })
      await expect(
        service.addRecipe(COLL_ID, OTHER_ID, RECIPE_ID)
      ).rejects.toThrow(ForbiddenException)
    })

    it("refuses a draft", async () => {
      mockCollectionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockCollection)
      })
      mockRecipeModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null)
      })
      await expect(
        service.addRecipe(COLL_ID, USER_ID, RECIPE_ID)
      ).rejects.toThrow(NotFoundException)
      expect(mockRecipeModel.findOne).toHaveBeenCalledWith({
        isDraft: { $ne: true },
        _id: new Types.ObjectId(RECIPE_ID)
      })
    })

    it("should throw 409 if recipe already in collection", async () => {
      const collWithRecipe = {
        ...mockCollection,
        recipeIds: [new Types.ObjectId(RECIPE_ID)],
        save: jest.fn()
      }
      mockCollectionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(collWithRecipe)
      })
      mockRecipeModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockRecipe)
      })
      await expect(
        service.addRecipe(COLL_ID, USER_ID, RECIPE_ID)
      ).rejects.toThrow(ConflictException)
    })
  })

  describe("removeRecipe", () => {
    it("should remove recipe from collection", async () => {
      const collWithRecipe = {
        ...mockCollection,
        recipeIds: [new Types.ObjectId(RECIPE_ID)],
        save: jest.fn().mockResolvedValue(undefined)
      }
      mockCollectionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(collWithRecipe)
      })
      mockRecipeModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([])
      })
      await service.removeRecipe(COLL_ID, USER_ID, RECIPE_ID)
      expect(collWithRecipe.save).toHaveBeenCalled()
    })
  })

  describe("reorder", () => {
    const [a, b, c] = [RECIPE_ID, OTHER_ID, COLL_ID]

    function givenRecipes(...ids: string[]) {
      const collection = {
        ...mockCollection,
        recipeIds: ids.map((id) => new Types.ObjectId(id)),
        save: jest.fn().mockResolvedValue(undefined)
      }
      mockCollectionModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(collection)
      })
      mockRecipeModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([])
      })
      return collection
    }

    it("saves the new order, and keeps the recipes it does not mention", async () => {
      const collection = givenRecipes(a, b, c)
      await service.reorder(COLL_ID, USER_ID, [c, a])
      expect(collection.recipeIds.map(String)).toEqual([c, a, b])
      expect(collection.save).toHaveBeenCalled()
    })

    it("refuses a recipe that is not in the collection", async () => {
      givenRecipes(a)
      await expect(service.reorder(COLL_ID, USER_ID, [b])).rejects.toThrow(
        BadRequestException
      )
    })

    it("is only for the owner", async () => {
      givenRecipes(a)
      await expect(service.reorder(COLL_ID, OTHER_ID, [a])).rejects.toThrow(
        ForbiddenException
      )
    })
  })
})
