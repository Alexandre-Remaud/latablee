import {
  IsString,
  IsArray,
  IsBoolean,
  IsOptional,
  IsInt,
  IsNumber,
  IsEnum,
  IsNotEmpty,
  IsUrl,
  MaxLength,
  Min,
  Max,
  ValidateNested,
  ArrayMaxSize,
  MinLength
} from "class-validator"
import { Type } from "class-transformer"

class StepIngredientDto {
  @IsInt()
  @Min(0)
  ingredient: number

  @IsNumber()
  @Min(0)
  quantity: number
}

class StepDto {
  @IsNumber()
  @Min(1)
  order: number

  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  instruction: string

  @IsOptional()
  @IsNumber()
  @Min(0)
  duration?: number

  @IsOptional()
  @IsEnum(["min", "sec"])
  durationUnit?: "min" | "sec"

  @IsOptional()
  @IsNumber()
  @Min(0)
  temperature?: number

  @IsOptional()
  @IsEnum(["C", "F"])
  temperatureUnit?: "C" | "F"

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StepIngredientDto)
  @ArrayMaxSize(100)
  ingredients?: StepIngredientDto[]
}

class IngredientDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string

  @IsNumber()
  @Min(0)
  quantity: number

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  unit: string
}

export class CreateRecipeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title: string

  // A draft may lack these three: the service requires them to publish
  @IsString()
  @MaxLength(2000)
  description: string

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IngredientDto)
  @ArrayMaxSize(100)
  ingredients: IngredientDto[]

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StepDto)
  @ArrayMaxSize(100)
  steps: StepDto[]

  @IsOptional()
  @IsUrl({ require_tld: false }, { message: "L'URL de l'image est invalide" })
  imageUrl?: string

  @IsOptional()
  @IsUrl(
    { require_tld: false },
    { message: "L'URL de la miniature est invalide" }
  )
  imageThumbnailUrl?: string

  @IsOptional()
  @IsUrl(
    { require_tld: false },
    { message: "L'URL de l'image moyenne est invalide" }
  )
  imageMediumUrl?: string

  @IsOptional()
  @IsString()
  imagePublicId?: string

  @IsOptional()
  @IsNumber()
  @Min(0)
  prepTime?: number

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  servings?: number

  @IsOptional()
  @IsEnum(["easy", "medium", "hard"])
  difficulty?: "easy" | "medium" | "hard"

  @IsOptional()
  @IsEnum([
    "appetizer",
    "starter",
    "main_course",
    "side_dish",
    "dessert",
    "snack",
    "beverage",
    "sauce"
  ])
  category?:
    | "appetizer"
    | "starter"
    | "main_course"
    | "side_dish"
    | "dessert"
    | "snack"
    | "beverage"
    | "sauce"

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10)
  @MinLength(2, { each: true })
  @MaxLength(30, { each: true })
  tags?: string[]

  @IsOptional()
  @IsBoolean()
  isDraft?: boolean
}
