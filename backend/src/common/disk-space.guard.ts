import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable
} from "@nestjs/common"
import type { Request } from "express"
import { statfs } from "node:fs/promises"

const MIN_FREE_BYTES = 5 * 1024 ** 3
const CACHE_MS = 10_000
const ADDING_METHODS = new Set(["POST", "PUT", "PATCH"])

// Registration is open and the disk is shared with other sites: what visitors add must not
// fill it. Reading, deleting and logging in still work.
@Injectable()
export class DiskSpaceGuard implements CanActivate {
  private checkedAt = 0
  private isFull = false

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>()
    const isAdding =
      ADDING_METHODS.has(request.method) &&
      (!request.path.includes("/auth/") ||
        request.path.endsWith("/auth/register"))
    if (process.env.NODE_ENV !== "production" || !isAdding) return true

    if (Date.now() - this.checkedAt >= CACHE_MS) {
      const { bavail, bsize } = await statfs(process.cwd())
      this.isFull = bavail * bsize < MIN_FREE_BYTES
      this.checkedAt = Date.now()
    }
    if (this.isFull) {
      throw new HttpException(
        "Le site n'a plus de place pour le moment, réessayez plus tard",
        HttpStatus.INSUFFICIENT_STORAGE
      )
    }
    return true
  }
}
