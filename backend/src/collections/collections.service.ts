import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  UnauthorizedException,
  ConflictException,
  BadRequestException
} from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model, Types, isValidObjectId } from "mongoose"
import { Collection, CollectionDocument } from "./entities/collection.entity"
import { PUBLISHED, Recipe } from "../recipes/entities/recipe.entity"
import { User } from "../users/entities/user.entity"
import { CreateCollectionDto } from "./dto/create-collection.dto"
import { UpdateCollectionDto } from "./dto/update-collection.dto"

function getFirstPhoto(recipes: Recipe[]): string | undefined {
  const recipe = recipes.find((r) => r.imageMediumUrl || r.imageUrl)
  return recipe?.imageMediumUrl || recipe?.imageUrl
}

@Injectable()
export class CollectionsService {
  constructor(
    @InjectModel(Collection.name) private collectionModel: Model<Collection>,
    @InjectModel(Recipe.name) private recipeModel: Model<Recipe>,
    @InjectModel(User.name) private userModel: Model<User>
  ) {}

  private validateObjectId(id: string): void {
    if (!isValidObjectId(id)) {
      throw new BadRequestException("Format d'identifiant invalide")
    }
  }

  // The recipes in the order chosen by the owner, without the deleted ones
  private async withRecipes(collection: CollectionDocument) {
    const recipes = await this.recipeModel
      .find({ ...PUBLISHED, _id: { $in: collection.recipeIds } })
      .exec()
    const recipeMap = new Map(recipes.map((r) => [r._id.toString(), r]))
    const ordered = collection.recipeIds
      .map((id) => recipeMap.get(id.toString()))
      .filter((recipe) => recipe !== undefined)

    return {
      ...collection.toObject(),
      recipeIds: ordered.map((recipe) => recipe._id),
      coverImage: collection.coverImage || getFirstPhoto(ordered),
      recipes: ordered
    }
  }

  async create(userId: string, dto: CreateCollectionDto) {
    return this.collectionModel.create({
      userId: new Types.ObjectId(userId),
      name: dto.name,
      description: dto.description,
      isPublic: dto.isPublic ?? false
    })
  }

  async findMine(userId: string, skip = 0, limit = 20) {
    const safeSkip = Math.max(0, skip)
    const safeLimit = Math.min(Math.max(1, limit), 100)
    const filter = { userId: new Types.ObjectId(userId) }
    const [data, total] = await Promise.all([
      this.collectionModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(safeSkip)
        .limit(safeLimit)
        .exec(),
      this.collectionModel.countDocuments(filter)
    ])
    return { data: await this.withCovers(data), total }
  }

  // The public collections of everyone, without those that have nothing to show
  async findPublic(search?: string, skip = 0, limit = 20) {
    const safeSkip = Math.max(0, skip)
    const safeLimit = Math.min(Math.max(1, limit), 100)
    const filter: Record<string, unknown> = {
      isPublic: true,
      recipeIds: {
        $in: await this.recipeModel.distinct("_id", PUBLISHED).exec()
      }
    }
    const name = search?.trim()
    if (name) {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      filter.name = { $regex: escaped, $options: "i" }
    }
    const [collections, total] = await Promise.all([
      this.collectionModel
        .find(filter)
        // `_id` keeps the order stable from one page to the next
        .sort({ createdAt: -1, _id: -1 })
        .skip(safeSkip)
        .limit(safeLimit)
        .exec(),
      this.collectionModel.countDocuments(filter)
    ])
    const [data, authors] = await Promise.all([
      this.withCovers(collections),
      this.userModel
        .find({ _id: { $in: collections.map((c) => c.userId) } })
        .select("name")
        .exec()
    ])
    const names = new Map(authors.map((a) => [a._id.toString(), a.name]))
    return {
      data: data.map((collection) => ({
        ...collection,
        authorName: names.get(collection.userId.toString())
      })),
      total
    }
  }

  private async withCovers(collections: CollectionDocument[]) {
    const recipes = await this.recipeModel
      .find({
        ...PUBLISHED,
        _id: { $in: collections.flatMap((c) => c.recipeIds) }
      })
      .select("imageMediumUrl imageUrl")
      .exec()
    const recipeMap = new Map(recipes.map((r) => [r._id.toString(), r]))
    return collections.map((collection) => {
      const existing = collection.recipeIds
        .map((id) => recipeMap.get(id.toString()))
        .filter((recipe) => recipe !== undefined)
      return {
        ...collection.toObject(),
        recipeIds: existing.map((recipe) => recipe._id),
        coverImage: collection.coverImage || getFirstPhoto(existing)
      }
    })
  }

  // Every public collection with a recipe, for the search engines
  async findAllForSitemap() {
    return this.collectionModel
      .find({ isPublic: true, "recipeIds.0": { $exists: true } })
      .select("updatedAt")
      .lean()
      .exec()
  }

  async findOne(collectionId: string, requestUserId: string | undefined) {
    this.validateObjectId(collectionId)
    const safeId = new Types.ObjectId(collectionId)
    const collection = await this.collectionModel.findById(safeId).exec()
    if (!collection) throw new NotFoundException("Collection introuvable")

    const isOwner =
      requestUserId && collection.userId.toString() === requestUserId
    if (!collection.isPublic && !requestUserId) {
      throw new UnauthorizedException()
    }
    if (!collection.isPublic && !isOwner) {
      throw new ForbiddenException("Cette collection est privée")
    }

    return this.withRecipes(collection)
  }

  async update(collectionId: string, userId: string, dto: UpdateCollectionDto) {
    this.validateObjectId(collectionId)
    const safeId = new Types.ObjectId(collectionId)
    const collection = await this.collectionModel.findById(safeId).exec()
    if (!collection) throw new NotFoundException("Collection introuvable")
    if (collection.userId.toString() !== userId) {
      throw new ForbiddenException("Cette collection ne vous appartient pas")
    }

    if (dto.name !== undefined) collection.name = dto.name
    if (dto.description !== undefined) collection.description = dto.description
    if (dto.isPublic !== undefined) collection.isPublic = dto.isPublic
    if (dto.coverImage !== undefined) collection.coverImage = dto.coverImage

    await collection.save()
    return collection
  }

  async remove(collectionId: string, userId: string) {
    this.validateObjectId(collectionId)
    const safeId = new Types.ObjectId(collectionId)
    const collection = await this.collectionModel.findById(safeId).exec()
    if (!collection) throw new NotFoundException("Collection introuvable")
    if (collection.userId.toString() !== userId) {
      throw new ForbiddenException("Cette collection ne vous appartient pas")
    }
    await this.collectionModel.findByIdAndDelete(safeId).exec()
    return { deleted: true }
  }

  async addRecipe(collectionId: string, userId: string, recipeId: string) {
    this.validateObjectId(collectionId)
    this.validateObjectId(recipeId)
    const safeCollectionId = new Types.ObjectId(collectionId)
    const safeRecipeId = new Types.ObjectId(recipeId)

    const collection = await this.collectionModel
      .findById(safeCollectionId)
      .exec()
    if (!collection) throw new NotFoundException("Collection introuvable")
    if (collection.userId.toString() !== userId) {
      throw new ForbiddenException("Cette collection ne vous appartient pas")
    }

    const recipe = await this.recipeModel
      .findOne({ ...PUBLISHED, _id: safeRecipeId })
      .exec()
    if (!recipe) throw new NotFoundException("Recette introuvable")

    const alreadyIn = collection.recipeIds.some(
      (id) => id.toString() === safeRecipeId.toString()
    )
    if (alreadyIn)
      throw new ConflictException("Cette recette est déjà dans la collection")

    collection.recipeIds.push(safeRecipeId)
    await collection.save()

    return this.withRecipes(collection)
  }

  async removeRecipe(collectionId: string, userId: string, recipeId: string) {
    this.validateObjectId(collectionId)
    this.validateObjectId(recipeId)
    const safeCollectionId = new Types.ObjectId(collectionId)

    const collection = await this.collectionModel
      .findById(safeCollectionId)
      .exec()
    if (!collection) throw new NotFoundException("Collection introuvable")
    if (collection.userId.toString() !== userId) {
      throw new ForbiddenException("Cette collection ne vous appartient pas")
    }

    collection.recipeIds = collection.recipeIds.filter(
      (id) => id.toString() !== recipeId
    )
    await collection.save()

    return this.withRecipes(collection)
  }

  async reorder(collectionId: string, userId: string, recipeIds: string[]) {
    this.validateObjectId(collectionId)
    const collection = await this.collectionModel
      .findById(new Types.ObjectId(collectionId))
      .exec()
    if (!collection) throw new NotFoundException("Collection introuvable")
    if (collection.userId.toString() !== userId) {
      throw new ForbiddenException("Cette collection ne vous appartient pas")
    }

    const current = collection.recipeIds.map(String)
    if (!recipeIds.every((id) => current.includes(id))) {
      throw new BadRequestException(
        "Cette recette n'est pas dans la collection"
      )
    }
    // A recipe added meanwhile in another tab stays, at the end
    const rest = current.filter((id) => !recipeIds.includes(id))
    collection.recipeIds = [...recipeIds, ...rest].map(
      (id) => new Types.ObjectId(id)
    )
    await collection.save()

    return this.withRecipes(collection)
  }
}
