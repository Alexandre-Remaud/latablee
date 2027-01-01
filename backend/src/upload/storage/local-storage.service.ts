import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import * as fs from "node:fs/promises"
import * as path from "node:path"
import * as crypto from "node:crypto"
import { resizeImage } from "./resize-image.js"
import type { StorageService, StorageResult } from "./storage.interface.js"

@Injectable()
export class LocalStorageService implements StorageService {
  private readonly uploadDir: string
  private readonly baseUrl: string

  constructor(private readonly configService: ConfigService) {
    this.uploadDir = path.join(process.cwd(), "uploads")
    const backendUrl = this.configService.get<string>("BACKEND_URL")
    this.baseUrl = `${backendUrl}/uploads`
  }

  async upload(
    buffer: Buffer,
    filename: string,
    mimetype: string
  ): Promise<StorageResult> {
    const images = await resizeImage(buffer)
    await fs.mkdir(this.uploadDir, { recursive: true })

    const ext = this.getExtension(mimetype)
    const publicId = crypto.randomUUID()

    const originalName = `${publicId}-original${ext}`
    const thumbnailName = `${publicId}-thumbnail${ext}`
    const mediumName = `${publicId}-medium${ext}`

    try {
      await Promise.all([
        fs.writeFile(path.join(this.uploadDir, originalName), images.original),
        fs.writeFile(
          path.join(this.uploadDir, thumbnailName),
          images.thumbnail
        ),
        fs.writeFile(path.join(this.uploadDir, mediumName), images.medium)
      ])
    } catch (err) {
      await this.delete(publicId)
      throw err
    }

    return {
      originalUrl: `${this.baseUrl}/${originalName}`,
      thumbnailUrl: `${this.baseUrl}/${thumbnailName}`,
      mediumUrl: `${this.baseUrl}/${mediumName}`,
      publicId
    }
  }

  async delete(publicId: string): Promise<void> {
    if (!this.isValidUuid(publicId)) return

    const files = await fs.readdir(this.uploadDir).catch(() => [])
    const toDelete = files.filter((f) => f.startsWith(publicId))
    await Promise.all(
      toDelete.map((f) =>
        fs.unlink(path.join(this.uploadDir, f)).catch(() => {})
      )
    )
  }

  private isValidUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value
    )
  }

  private getExtension(mimetype: string): string {
    const map: Record<string, string> = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp"
    }
    return map[mimetype] ?? ".jpg"
  }
}
