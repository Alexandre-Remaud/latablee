import { BadRequestException, Injectable } from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model, Types } from "mongoose"
import { Meal, MealPlan } from "./entities/meal-plan.entity"
import { SaveMealPlanDto } from "./dto/save-meal-plan.dto"
import { PUBLISHED, Recipe } from "../recipes/entities/recipe.entity"
import { ShoppingListsService } from "../shopping-lists/shopping-lists.service"

const DEFAULT_SERVINGS = 4

function toDate(weekStart: string) {
  return new Date(`${weekStart}T00:00:00Z`)
}

@Injectable()
export class MealPlansService {
  constructor(
    @InjectModel(MealPlan.name) private mealPlanModel: Model<MealPlan>,
    @InjectModel(Recipe.name) private recipeModel: Model<Recipe>,
    private readonly shoppingListsService: ShoppingListsService
  ) {}

  // Recipes deleted since they were planned are left out
  private async attachRecipes(meals: Meal[]) {
    const recipes = await this.recipeModel
      .find({ ...PUBLISHED, _id: { $in: meals.map((meal) => meal.recipeId) } })
      .select("title imageThumbnailUrl servings")
      .exec()
    const recipeById = new Map(recipes.map((r) => [r._id.toString(), r]))

    return meals.flatMap(({ day, slot, recipeId, servings }) => {
      const recipe = recipeById.get(recipeId.toString())
      return recipe
        ? [
            {
              day,
              slot,
              recipeId: recipeId.toString(),
              servings: servings ?? recipe.servings ?? DEFAULT_SERVINGS,
              recipe: {
                _id: recipe._id.toString(),
                title: recipe.title,
                imageThumbnailUrl: recipe.imageThumbnailUrl
              }
            }
          ]
        : []
    })
  }

  async findWeek(userId: string, weekStart: string) {
    const plan = await this.mealPlanModel
      .findOne({
        userId: new Types.ObjectId(userId),
        weekStart: toDate(weekStart)
      })
      .exec()
    return { weekStart, meals: await this.attachRecipes(plan?.meals ?? []) }
  }

  async save(userId: string, { weekStart, meals }: SaveMealPlanDto) {
    const plan = await this.mealPlanModel
      .findOneAndUpdate(
        { userId: new Types.ObjectId(userId), weekStart: toDate(weekStart) },
        {
          $set: {
            meals: meals.map(({ day, slot, recipeId, servings }) => ({
              day,
              slot,
              recipeId: new Types.ObjectId(recipeId),
              servings: servings ?? undefined
            }))
          }
        },
        { upsert: true, returnDocument: "after", runValidators: true }
      )
      .exec()
    return { weekStart, meals: await this.attachRecipes(plan.meals) }
  }

  async createShoppingList(userId: string, weekStart: string) {
    const { meals } = await this.findWeek(userId, weekStart)
    if (meals.length === 0) {
      throw new BadRequestException("Aucun repas planifié cette semaine")
    }

    // A recipe planned several times counts for all its servings
    const servingsByRecipe = new Map<string, number>()
    for (const { recipeId, servings } of meals) {
      servingsByRecipe.set(
        recipeId,
        (servingsByRecipe.get(recipeId) ?? 0) + servings
      )
    }

    const monday = toDate(weekStart).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    })
    return this.shoppingListsService.create(userId, {
      name: `Semaine du ${monday}`,
      recipeIds: [...servingsByRecipe.keys()],
      servingsOverrides: [...servingsByRecipe].map(([recipeId, servings]) => ({
        recipeId,
        servings
      }))
    })
  }
}
