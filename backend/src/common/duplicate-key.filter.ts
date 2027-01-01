import {
  ArgumentsHost,
  Catch,
  ConflictException,
  type ExceptionFilter
} from "@nestjs/common"
import { BaseExceptionFilter } from "@nestjs/core"

const DUPLICATE_KEY = 11000

// Two identical requests at once both pass the checks of the services, then the
// unique index stops the second one: that is a conflict, not a server error
@Catch()
export class DuplicateKeyFilter
  extends BaseExceptionFilter
  implements ExceptionFilter
{
  catch(exception: unknown, host: ArgumentsHost) {
    const isDuplicate =
      exception instanceof Error &&
      (exception as { code?: unknown }).code === DUPLICATE_KEY
    super.catch(
      isDuplicate
        ? new ConflictException("Cet élément existe déjà")
        : exception,
      host
    )
  }
}
