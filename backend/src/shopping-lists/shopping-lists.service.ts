import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException
} from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model, Types, isValidObjectId } from "mongoose"
import { ShoppingList, ShoppingItem } from "./entities/shopping-list.entity"
import { PUBLISHED, Recipe } from "../recipes/entities/recipe.entity"
import { CreateShoppingListDto } from "./dto/create-shopping-list.dto"
import { AddRecipeDto } from "./dto/add-recipe.dto"

const DEFAULT_SERVINGS = 4

const round = (quantity: number) => Math.round(quantity * 100) / 100

const itemKey = (item: { name: string; unit?: string | null }) =>
  `${item.name.toLowerCase()}|${item.unit?.toLowerCase() ?? ""}`

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, "fr", { sensitivity: "base" })

@Injectable()
export class ShoppingListsService {
  constructor(
    @InjectModel(ShoppingList.name)
    private shoppingListModel: Model<ShoppingList>,
    @InjectModel(Recipe.name)
    private recipeModel: Model<Recipe>
  ) {}

  private validateObjectId(id: string): void {
    if (!isValidObjectId(id)) {
      throw new BadRequestException("Format d'identifiant invalide")
    }
  }

  private async assertOwner(userId: string, listId: string) {
    this.validateObjectId(listId)
    const list = await this.shoppingListModel.findById(listId).exec()
    if (!list) throw new NotFoundException("Liste introuvable")
    if (list.userId.toString() !== userId) throw new ForbiddenException()
    return list
  }

  private async aggregateItems(
    recipeIds: Types.ObjectId[],
    overrides: { recipeId: Types.ObjectId; servings: number }[]
  ): Promise<Omit<ShoppingItem, "_id">[]> {
    const recipes = await this.recipeModel
      .find({ ...PUBLISHED, _id: { $in: recipeIds } })
      .exec()
    return this.aggregateRecipes(recipes, overrides)
  }

  private aggregateRecipes(
    recipes: Recipe[],
    overrides: { recipeId: Types.ObjectId; servings: number }[]
  ): Omit<ShoppingItem, "_id">[] {
    const overrideMap = new Map(
      overrides.map((o) => [o.recipeId.toString(), o.servings])
    )

    const itemMap = new Map<
      string,
      { name: string; quantity: number | null; unit: string | null }
    >()

    for (const recipe of recipes) {
      const originalServings = recipe.servings ?? DEFAULT_SERVINGS
      const targetServings =
        overrideMap.get(recipe._id.toString()) ?? originalServings
      const ratio = originalServings > 0 ? targetServings / originalServings : 1

      for (const ing of recipe.ingredients) {
        const normalizedName = ing.name.trim()
        const normalizedUnit = ing.unit?.trim() || null
        const key = itemKey({ name: normalizedName, unit: normalizedUnit })

        const existing = itemMap.get(key)
        const scaledQty = ing.quantity > 0 ? round(ing.quantity * ratio) : null

        if (!existing) {
          itemMap.set(key, {
            name: normalizedName,
            quantity: scaledQty,
            unit: normalizedUnit
          })
        } else if (existing.quantity !== null && scaledQty !== null) {
          existing.quantity = round(existing.quantity + scaledQty)
        }
      }
    }

    return Array.from(itemMap.values())
      .map((item) => ({
        name: item.name,
        ...(item.quantity !== null ? { quantity: item.quantity } : {}),
        ...(item.unit ? { unit: item.unit } : {}),
        checked: false
      }))
      .sort(byName)
  }

  async create(userId: string, dto: CreateShoppingListDto) {
    const recipeObjectIds = dto.recipeIds.map((id) => {
      this.validateObjectId(id)
      return new Types.ObjectId(id)
    })

    const overrides = (dto.servingsOverrides ?? []).map((o) => ({
      recipeId: new Types.ObjectId(o.recipeId),
      servings: o.servings
    }))

    const items = await this.aggregateItems(recipeObjectIds, overrides)

    return this.shoppingListModel.create({
      userId: new Types.ObjectId(userId),
      name: dto.name,
      items,
      recipeIds: recipeObjectIds,
      servingsOverrides: overrides
    })
  }

  async findAll(userId: string) {
    const data = await this.shoppingListModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .exec()

    return { data, total: data.length }
  }

  async findOne(userId: string, listId: string) {
    return this.assertOwner(userId, listId)
  }

  async rename(userId: string, listId: string, name: string) {
    const list = await this.assertOwner(userId, listId)
    list.name = name
    await list.save()
    return list
  }

  // Adds to what the list holds: its checked items stay checked, and the
  // ingredients of a recipe deleted since then stay too
  async addRecipe(userId: string, listId: string, dto: AddRecipeDto) {
    this.validateObjectId(dto.recipeId)
    const list = await this.assertOwner(userId, listId)
    const recipe = await this.recipeModel
      .findOne({ ...PUBLISHED, _id: new Types.ObjectId(dto.recipeId) })
      .exec()
    if (!recipe) throw new NotFoundException("Recette introuvable")

    const defaultServings = recipe.servings ?? DEFAULT_SERVINGS
    const servings = dto.servings ?? defaultServings
    const alreadyPresent = list.recipeIds.some(
      (id) => id.toString() === dto.recipeId
    )
    const override = list.servingsOverrides.find(
      (o) => o.recipeId.toString() === dto.recipeId
    )
    if (!alreadyPresent) list.recipeIds.push(recipe._id)
    if (override) {
      override.servings += servings
    } else if (alreadyPresent || servings !== defaultServings) {
      list.servingsOverrides.push({
        recipeId: recipe._id,
        servings: servings + (alreadyPresent ? defaultServings : 0)
      })
    }

    const added = this.aggregateRecipes(
      [recipe],
      [{ recipeId: recipe._id, servings }]
    )
    for (const item of added) {
      const existing = list.items.find((i) => itemKey(i) === itemKey(item))
      if (!existing) {
        list.items.push(item as ShoppingItem)
      } else if (existing.quantity && item.quantity) {
        existing.quantity = round(existing.quantity + item.quantity)
        existing.checked = false
      }
    }
    list.items.sort(byName)
    await list.save()
    return list
  }

  async toggleItem(
    userId: string,
    listId: string,
    itemId: string,
    checked: boolean
  ) {
    this.validateObjectId(listId)
    this.validateObjectId(itemId)

    await this.shoppingListModel
      .updateOne(
        {
          _id: new Types.ObjectId(listId),
          userId: new Types.ObjectId(userId)
        },
        { $set: { "items.$[item].checked": checked } },
        { arrayFilters: [{ "item._id": new Types.ObjectId(itemId) }] }
      )
      .exec()

    return this.assertOwner(userId, listId)
  }

  async remove(userId: string, listId: string) {
    const list = await this.assertOwner(userId, listId)
    await list.deleteOne()
    return { message: "Liste supprimée" }
  }
}
