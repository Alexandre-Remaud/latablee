import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable
} from "@nestjs/common"
import type { Request } from "express"
import type { JwtPayload } from "../auth/auth.service"
import { RecipePhotosService } from "./recipe-photos.service"

/** Runs before the photos are received. */
@Injectable()
export class RecipePhotosGuard implements CanActivate {
  constructor(private readonly recipePhotos: RecipePhotosService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>()
    const user = request.user as JwtPayload | undefined
    if (this.recipePhotos.isAvailableTo(user?.email)) return true
    throw new ForbiddenException(
      "La lecture des photos n'est pas disponible pour ce compte"
    )
  }
}
