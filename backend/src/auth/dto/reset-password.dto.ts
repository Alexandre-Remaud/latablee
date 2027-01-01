import { PickType } from "@nestjs/mapped-types"
import { IsNotEmpty, IsString } from "class-validator"
import { RegisterDto } from "./register.dto"

export class ResetPasswordDto extends PickType(RegisterDto, ["password"]) {
  @IsString()
  @IsNotEmpty()
  token: string
}
