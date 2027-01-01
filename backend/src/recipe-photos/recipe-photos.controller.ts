import {
  BadRequestException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors
} from "@nestjs/common"
import { FilesInterceptor } from "@nestjs/platform-express"
import { Throttle } from "@nestjs/throttler"
import { memoryStorage } from "multer"
import { CurrentUser } from "../auth/decorators/current-user.decorator"
import { RecipePhotosGuard } from "./recipe-photos.guard"
import { RecipePhotosService } from "./recipe-photos.service"

const MAX_PHOTOS = 4
// Straight from a phone, unlike the photos that the site keeps
const MAX_FILE_SIZE = 12 * 1024 * 1024
const ALLOWED_MIMETYPES = ["image/jpeg", "image/png", "image/webp"]

@Controller("recipe-photos")
export class RecipePhotosController {
  constructor(private readonly recipePhotos: RecipePhotosService) {}

  @Get()
  getAvailability(@CurrentUser("email") email: string) {
    return { isAvailable: this.recipePhotos.isAvailableTo(email) }
  }

  @Post("read")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UseGuards(RecipePhotosGuard)
  @UseInterceptors(
    FilesInterceptor("files", MAX_PHOTOS, {
      storage: memoryStorage(),
      limits: { fileSize: MAX_FILE_SIZE },
      fileFilter: (_req, file, cb) => {
        if (ALLOWED_MIMETYPES.includes(file.mimetype)) cb(null, true)
        else {
          cb(
            new BadRequestException(
              "Format de fichier non supporté. Utilisez JPEG, PNG ou WebP."
            ),
            false
          )
        }
      }
    })
  )
  read(@UploadedFiles() files: Express.Multer.File[] | undefined) {
    if (!files?.length) throw new BadRequestException("Aucune photo fournie.")
    return this.recipePhotos.read(files.map(({ buffer }) => buffer))
  }
}
