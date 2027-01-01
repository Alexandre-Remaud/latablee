import { Module } from "@nestjs/common"
import { MongooseModule } from "@nestjs/mongoose"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { APP_FILTER, APP_GUARD } from "@nestjs/core"
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler"
import { RecipesModule } from "./recipes/recipes.module"
import { AuthModule } from "./auth/auth.module"
import { UploadModule } from "./upload/upload.module"
import { UsersModule } from "./users/users.module"
import { FavoritesModule } from "./favorites/favorites.module"
import { ReviewsModule } from "./reviews/reviews.module"
import { ShoppingListsModule } from "./shopping-lists/shopping-lists.module"
import { CollectionsModule } from "./collections/collections.module"
import { TagsModule } from "./tags/tags.module"
import { MealPlansModule } from "./meal-plans/meal-plans.module"
import { RecipePhotosModule } from "./recipe-photos/recipe-photos.module"
import { AdminModule } from "./admin/admin.module"
import { JwtAuthGuard } from "./auth/guards/jwt-auth.guard"
import { RolesGuard } from "./auth/guards/roles.guard"
import { validate } from "./config/env.validation"
import { DuplicateKeyFilter } from "./common/duplicate-key.filter"
import { DiskSpaceGuard } from "./common/disk-space.guard"
import { AppController } from "./app.controller"

@Module({
  controllers: [AppController],
  imports: [
    ConfigModule.forRoot({ validate, isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        name: "default",
        ttl: 60000,
        limit: 100
      }
    ]),
    MongooseModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>("MONGO_URI"),
        dbName: configService.get<string>("MONGO_DB_NAME")
      }),
      inject: [ConfigService]
    }),
    AuthModule,
    RecipesModule,
    UploadModule,
    UsersModule,
    FavoritesModule,
    ReviewsModule,
    ShoppingListsModule,
    CollectionsModule,
    TagsModule,
    MealPlansModule,
    RecipePhotosModule,
    AdminModule
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: DuplicateKeyFilter
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard
    },
    {
      provide: APP_GUARD,
      useClass: DiskSpaceGuard
    }
  ]
})
export class AppModule {}
