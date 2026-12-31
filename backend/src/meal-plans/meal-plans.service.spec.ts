import { BadRequestException } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import { getModelToken } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { MealPlansService } from "./meal-plans.service"
import { MealPlan } from "./entities/meal-plan.entity"
import { Recipe } from "../recipes/entities/recipe.entity"
import { ShoppingListsService } from "../shopping-lists/shopping-lists.service"

const USER_ID = "507f1f77bcf86cd799439011"
const WEEK = "2026-12-28"
const soup = { _id: new Types.ObjectId(), title: "Soupe", servings: 4 }
const cake = { _id: new Types.ObjectId(), title: "Gâteau", servings: 6 }

const exec = (value: unknown) => ({ exec: jest.fn().mockResolvedValue(value) })
const mealPlanModel = { findOne: jest.fn(), findOneAndUpdate: jest.fn() }
const recipeModel = { find: jest.fn() }
const shoppingListsService = { create: jest.fn() }

describe("MealPlansService", () => {
  let service: MealPlansService

  beforeEach(async () => {
    jest.clearAllMocks()
    recipeModel.find.mockReturnValue({ select: () => exec([soup, cake]) })
    const module = await Test.createTestingModule({
      providers: [
        MealPlansService,
        { provide: getModelToken(MealPlan.name), useValue: mealPlanModel },
        { provide: getModelToken(Recipe.name), useValue: recipeModel },
        { provide: ShoppingListsService, useValue: shoppingListsService }
      ]
    }).compile()
    service = module.get(MealPlansService)
  })

  it("should return an empty week when nothing is planned", async () => {
    mealPlanModel.findOne.mockReturnValue(exec(null))

    expect(await service.findWeek(USER_ID, WEEK)).toEqual({
      weekStart: WEEK,
      meals: []
    })
    expect(mealPlanModel.findOne).toHaveBeenCalledWith({
      userId: new Types.ObjectId(USER_ID),
      weekStart: new Date("2026-12-28T00:00:00Z")
    })
  })

  it("should leave out deleted recipes and default to the recipe servings", async () => {
    mealPlanModel.findOne.mockReturnValue(
      exec({
        meals: [
          { day: 0, slot: "lunch", recipeId: cake._id },
          { day: 1, slot: "lunch", recipeId: new Types.ObjectId() }
        ]
      })
    )

    const { meals } = await service.findWeek(USER_ID, WEEK)

    expect(meals).toHaveLength(1)
    expect(meals[0]).toMatchObject({
      servings: 6,
      recipe: { title: "Gâteau" }
    })
  })

  it("should only write the plan of the current user", async () => {
    mealPlanModel.findOneAndUpdate.mockReturnValue(exec({ meals: [] }))

    await service.save(USER_ID, { weekStart: WEEK, meals: [] })

    expect(mealPlanModel.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ userId: new Types.ObjectId(USER_ID) }),
      { $set: { meals: [] } },
      expect.objectContaining({ upsert: true })
    )
  })

  it("should add up the servings of a recipe planned several times", async () => {
    mealPlanModel.findOne.mockReturnValue(
      exec({
        meals: [
          { day: 0, slot: "lunch", recipeId: soup._id, servings: 2 },
          { day: 0, slot: "dinner", recipeId: cake._id, servings: 3 },
          { day: 2, slot: "dinner", recipeId: soup._id }
        ]
      })
    )

    await service.createShoppingList(USER_ID, WEEK)

    expect(shoppingListsService.create).toHaveBeenCalledWith(USER_ID, {
      name: "Semaine du 28 décembre 2026",
      recipeIds: [soup._id.toString(), cake._id.toString()],
      servingsOverrides: [
        { recipeId: soup._id.toString(), servings: 6 },
        { recipeId: cake._id.toString(), servings: 3 }
      ]
    })
  })

  it("should refuse to build a list from an empty week", async () => {
    mealPlanModel.findOne.mockReturnValue(exec(null))

    await expect(service.createShoppingList(USER_ID, WEEK)).rejects.toThrow(
      BadRequestException
    )
  })
})
