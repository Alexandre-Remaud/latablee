import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsMongoId,
  IsOptional,
  Max,
  Min,
  ValidateNested
} from "class-validator"
import { Type } from "class-transformer"
import { WeekDto } from "./week.dto"
import { MEAL_SLOTS, type MealSlot } from "../entities/meal-plan.entity"

export class MealDto {
  @IsInt()
  @Min(0)
  @Max(6)
  day: number

  @IsIn(MEAL_SLOTS)
  slot: MealSlot

  @IsMongoId()
  recipeId: string

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  servings?: number
}

export class SaveMealPlanDto extends WeekDto {
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => MealDto)
  meals: MealDto[]
}
