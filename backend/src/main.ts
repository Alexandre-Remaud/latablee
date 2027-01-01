import { NestFactory } from "@nestjs/core"
import type { NestExpressApplication } from "@nestjs/platform-express"
import { AppModule } from "./app.module"
import { ConfigService } from "@nestjs/config"
import helmet from "helmet"
import { ValidationPipe } from "@nestjs/common"
import { Response, NextFunction } from "express"
import cookieParser from "cookie-parser"
import express from "express"
import * as path from "node:path"
import { originCheck } from "./auth/middleware/origin-check.middleware"
import { getApiPath } from "./config/api-path"
import { CollectionsService } from "./collections/collections.service"
import { RecipesService } from "./recipes/recipes.service"
import { UsersService } from "./users/users.service"
import { WebsitePages } from "./website-pages"
import { serveWebsite } from "./website.middleware"

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule)
  const configService = app.get(ConfigService)
  const apiPath = getApiPath(configService.get<string>("BACKEND_URL"))

  // Without it, every visitor behind the proxy would share the same request limit
  app.set("trust proxy", configService.get<number>("TRUST_PROXY", 0))
  app.setGlobalPrefix(apiPath)

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true
    })
  )

  const frontendOrigin = new URL(
    configService.get<string>("FRONTEND_URL", "http://localhost:5173")
  ).origin

  app.use(cookieParser())
  app.use(
    helmet({
      contentSecurityPolicy: {
        // Previews of the photos, S3 storage and avatars
        directives: { "img-src": ["'self'", "data:", "blob:", "https:"] }
      }
    })
  )
  app.enableCors({
    origin: frontendOrigin,
    credentials: true
  })
  app.use(originCheck(frontendOrigin))

  app.use(
    `${apiPath}/uploads`,
    (_req: unknown, res: Response, next: NextFunction) => {
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin")
      next()
    },
    express.static(path.join(process.cwd(), "uploads"))
  )

  const frontendDir = configService.get<string>("FRONTEND_DIR")
  if (frontendDir) {
    const pages = new WebsitePages(
      frontendOrigin,
      app.get(RecipesService),
      app.get(CollectionsService),
      app.get(UsersService)
    )
    app.use(serveWebsite(frontendDir, apiPath, pages))
  }

  const port = configService.get<number>("PORT", 3000)
  try {
    await app.listen(port)
    console.log(`Server running on ${port}`)
  } catch (err) {
    console.error("Failed to start server:", err)
    process.exit(1)
  }
}
void bootstrap()
