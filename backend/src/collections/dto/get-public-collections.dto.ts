import { IsOptional, IsString, MaxLength } from "class-validator"
import { GetCollectionsDto } from "./get-collections.dto"

export class GetPublicCollectionsDto extends GetCollectionsDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string
}
