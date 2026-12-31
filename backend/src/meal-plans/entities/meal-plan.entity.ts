import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { HydratedDocument, Types } from "mongoose"

export type MealPlanDocument = HydratedDocument<MealPlan>

export const MEAL_SLOTS = ["breakfast", "lunch", "dinner"] as const
export type MealSlot = (typeof MEAL_SLOTS)[number]

@Schema({ _id: false })
export class Meal {
  // 0 = Monday, 6 = Sunday
  @Prop({ required: true, min: 0, max: 6 })
  day: number

  @Prop({ type: String, required: true, enum: MEAL_SLOTS })
  slot: MealSlot

  @Prop({ type: Types.ObjectId, ref: "Recipe", required: true })
  recipeId: Types.ObjectId

  @Prop({ min: 1 })
  servings?: number
}

@Schema({ timestamps: true })
export class MealPlan {
  _id: Types.ObjectId

  @Prop({ type: Types.ObjectId, ref: "User", required: true })
  userId: Types.ObjectId

  // Monday of the week, at midnight UTC
  @Prop({ required: true })
  weekStart: Date

  @Prop({ type: [Meal], default: [] })
  meals: Meal[]

  createdAt: Date
  updatedAt: Date
}

export const MealPlanSchema = SchemaFactory.createForClass(MealPlan)

MealPlanSchema.index({ userId: 1, weekStart: 1 }, { unique: true })
