import { ArrayUnique, IsArray, IsMongoId } from "class-validator"

export class ReorderRecipesDto {
  @IsArray()
  @ArrayUnique()
  @IsMongoId({ each: true })
  recipeIds: string[]
}
