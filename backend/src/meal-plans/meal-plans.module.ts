import { Module } from "@nestjs/common"
import { MongooseModule } from "@nestjs/mongoose"
import { MealPlansController } from "./meal-plans.controller"
import { MealPlansService } from "./meal-plans.service"
import { MealPlan, MealPlanSchema } from "./entities/meal-plan.entity"
import { Recipe, RecipeSchema } from "../recipes/entities/recipe.entity"
import { ShoppingListsModule } from "../shopping-lists/shopping-lists.module"

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: MealPlan.name, schema: MealPlanSchema },
      { name: Recipe.name, schema: RecipeSchema }
    ]),
    ShoppingListsModule
  ],
  controllers: [MealPlansController],
  providers: [MealPlansService]
})
export class MealPlansModule {}
