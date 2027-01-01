import { PickType } from "@nestjs/mapped-types"
import { LoginDto } from "./login.dto"

export class EmailDto extends PickType(LoginDto, ["email"]) {}
