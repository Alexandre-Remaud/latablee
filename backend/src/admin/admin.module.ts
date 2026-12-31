import { Module } from "@nestjs/common"
import { MongooseModule } from "@nestjs/mongoose"
import { AuthModule } from "../auth/auth.module"
import {
  Collection,
  CollectionSchema
} from "../collections/entities/collection.entity"
import { Favorite, FavoriteSchema } from "../favorites/entities/favorite.entity"
import {
  MealPlan,
  MealPlanSchema
} from "../meal-plans/entities/meal-plan.entity"
import { Recipe, RecipeSchema } from "../recipes/entities/recipe.entity"
import { RecipesModule } from "../recipes/recipes.module"
import { Review, ReviewSchema } from "../reviews/entities/review.entity"
import { ReviewsModule } from "../reviews/reviews.module"
import {
  ShoppingList,
  ShoppingListSchema
} from "../shopping-lists/entities/shopping-list.entity"
import { UploadModule } from "../upload/upload.module"
import { User, UserSchema } from "../users/entities/user.entity"
import { AdminController } from "./admin.controller"
import { AdminService } from "./admin.service"

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Recipe.name, schema: RecipeSchema },
      { name: Review.name, schema: ReviewSchema },
      { name: Favorite.name, schema: FavoriteSchema },
      { name: Collection.name, schema: CollectionSchema },
      { name: ShoppingList.name, schema: ShoppingListSchema },
      { name: MealPlan.name, schema: MealPlanSchema }
    ]),
    AuthModule,
    RecipesModule,
    ReviewsModule,
    UploadModule
  ],
  controllers: [AdminController],
  providers: [AdminService]
})
export class AdminModule {}
