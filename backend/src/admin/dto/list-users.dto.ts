import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator"
import { Role } from "../../auth/role.enum"
import { PageDto } from "./page.dto"

export class ListUsersDto extends PageDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string

  @IsOptional()
  @IsEnum(Role)
  role?: Role
}
