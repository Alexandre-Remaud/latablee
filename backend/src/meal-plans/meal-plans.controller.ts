import { Body, Controller, Get, Post, Put, Query } from "@nestjs/common"
import { CurrentUser } from "../auth/decorators/current-user.decorator"
import { MealPlansService } from "./meal-plans.service"
import { SaveMealPlanDto } from "./dto/save-meal-plan.dto"
import { WeekDto } from "./dto/week.dto"

@Controller("meal-plans")
export class MealPlansController {
  constructor(private readonly mealPlansService: MealPlansService) {}

  @Get()
  findWeek(@CurrentUser("sub") userId: string, @Query() query: WeekDto) {
    return this.mealPlansService.findWeek(userId, query.weekStart)
  }

  @Put()
  save(@CurrentUser("sub") userId: string, @Body() dto: SaveMealPlanDto) {
    return this.mealPlansService.save(userId, dto)
  }

  @Post("shopping-list")
  createShoppingList(@CurrentUser("sub") userId: string, @Body() dto: WeekDto) {
    return this.mealPlansService.createShoppingList(userId, dto.weekStart)
  }
}
