import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { HydratedDocument, Types } from "mongoose"

export type RecipeDocument = HydratedDocument<Recipe>

@Schema({ _id: false })
class StepIngredient {
  // Its position in the ingredients of the recipe, which give its name and its unit
  @Prop({ required: true })
  ingredient: number

  // For this step alone: the recipe has the total
  @Prop({ required: true })
  quantity: number
}

@Schema({ _id: false })
class Step {
  @Prop({ required: true })
  order: number

  @Prop({ required: true })
  instruction: string

  @Prop()
  duration?: number

  @Prop()
  durationUnit?: "min" | "sec"

  @Prop()
  temperature?: number

  @Prop()
  temperatureUnit?: "C" | "F"

  @Prop()
  note?: string

  // The recipes older than this link have none
  @Prop({ type: [StepIngredient], default: undefined })
  ingredients?: StepIngredient[]
}

@Schema({ _id: false })
class Ingredient {
  @Prop({ required: true })
  name: string

  @Prop({ required: true })
  quantity: number

  @Prop({ required: true })
  unit: string
}

@Schema({ timestamps: true })
export class Recipe {
  _id: Types.ObjectId

  @Prop({ required: true })
  title: string

  @Prop({
    required(this: Recipe) {
      return !this.isDraft
    }
  })
  description: string

  @Prop({ type: [Ingredient], required: true })
  ingredients: Ingredient[]

  @Prop({ type: [Step], required: true })
  steps: Step[]

  @Prop()
  imageUrl?: string

  @Prop()
  imageThumbnailUrl?: string

  @Prop()
  imageMediumUrl?: string

  @Prop()
  imagePublicId?: string

  @Prop({ default: 0 })
  prepTime?: number

  @Prop({ default: 0 })
  cookTime?: number

  @Prop({ default: 4 })
  servings?: number

  @Prop({ type: String, enum: ["easy", "medium", "hard"] })
  difficulty?: string

  @Prop({
    type: String,
    enum: [
      "appetizer",
      "starter",
      "main_course",
      "side_dish",
      "dessert",
      "snack",
      "beverage",
      "sauce"
    ]
  })
  category?: string

  @Prop({ type: [String], default: [], index: true })
  tags: string[]

  @Prop({ type: Types.ObjectId, ref: "User", required: true, index: true })
  userId: Types.ObjectId

  // Only its author sees a draft, which may be incomplete
  @Prop({ default: false })
  isDraft?: boolean

  @Prop({ default: 0 })
  averageRating: number

  @Prop({ default: 0 })
  ratingsCount: number

  createdAt: Date
  updatedAt: Date
}

export const RecipeSchema = SchemaFactory.createForClass(Recipe)

// Every query that shows recipes to anyone else than their author needs it.
// The recipes older than the drafts have no `isDraft`
export const PUBLISHED = { isDraft: { $ne: true } } as const

export function computeCookTime(
  steps: Pick<Step, "duration" | "durationUnit">[]
): number {
  const minutes = steps.reduce((total, { duration = 0, durationUnit }) => {
    return total + (durationUnit === "sec" ? duration / 60 : duration)
  }, 0)
  return Math.ceil(minutes)
}

RecipeSchema.index({ createdAt: -1, _id: -1 })
RecipeSchema.index({ userId: 1, createdAt: -1 })

RecipeSchema.pre<RecipeDocument>("save", function () {
  if (this.steps && this.steps.length > 0) {
    this.cookTime = computeCookTime(this.steps)
  }
})
