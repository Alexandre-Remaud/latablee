import { Module } from "@nestjs/common"
import { RecipePhotosController } from "./recipe-photos.controller"
import { RecipePhotosService } from "./recipe-photos.service"

@Module({
  controllers: [RecipePhotosController],
  providers: [RecipePhotosService]
})
export class RecipePhotosModule {}
