import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Query
} from "@nestjs/common"
import { CurrentUser } from "../auth/decorators/current-user.decorator"
import { Roles } from "../auth/decorators/roles.decorator"
import { Role } from "../auth/role.enum"
import { AdminService } from "./admin.service"
import { ListUsersDto } from "./dto/list-users.dto"
import { PageDto } from "./dto/page.dto"
import { UpdateRoleDto } from "./dto/update-role.dto"

@Roles(Role.ADMIN)
@Controller("admin")
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("stats")
  getStats() {
    return this.adminService.getStats()
  }

  @Get("users")
  getUsers(@Query() query: ListUsersDto) {
    return this.adminService.getUsers(query)
  }

  @Patch("users/:id/role")
  updateRole(
    @CurrentUser("sub") adminId: string,
    @Param("id") id: string,
    @Body() dto: UpdateRoleDto
  ) {
    return this.adminService.updateRole(adminId, id, dto.role)
  }

  @Delete("users/:id")
  deleteUser(@CurrentUser("sub") adminId: string, @Param("id") id: string) {
    return this.adminService.deleteUser(adminId, id)
  }

  @Get("reviews")
  getReviews(@Query() query: PageDto) {
    return this.adminService.getReviews(query)
  }

  @Delete("reviews/:id")
  deleteReview(@CurrentUser("sub") adminId: string, @Param("id") id: string) {
    return this.adminService.deleteReview(adminId, id)
  }
}
