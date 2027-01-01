import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectsCommand
} from "@aws-sdk/client-s3"
import * as crypto from "node:crypto"
import { resizeImage } from "./resize-image.js"
import type { StorageService, StorageResult } from "./storage.interface.js"

@Injectable()
export class S3StorageService implements StorageService {
  private readonly s3: S3Client
  private readonly bucket: string
  private readonly publicUrl: string

  constructor(private readonly configService: ConfigService) {
    this.bucket = this.configService.getOrThrow<string>("S3_BUCKET")
    this.publicUrl = this.configService.getOrThrow<string>("S3_PUBLIC_URL")

    this.s3 = new S3Client({
      region: this.configService.get<string>("S3_REGION", "auto"),
      endpoint: this.configService.getOrThrow<string>("S3_ENDPOINT"),
      credentials: {
        accessKeyId: this.configService.getOrThrow<string>("S3_ACCESS_KEY_ID"),
        secretAccessKey: this.configService.getOrThrow<string>(
          "S3_SECRET_ACCESS_KEY"
        )
      }
    })
  }

  async upload(
    buffer: Buffer,
    filename: string,
    mimetype: string
  ): Promise<StorageResult> {
    const ext = this.getExtension(mimetype)
    const publicId = crypto.randomUUID()

    const keys = {
      original: `${publicId}-original${ext}`,
      thumbnail: `${publicId}-thumbnail${ext}`,
      medium: `${publicId}-medium${ext}`
    }

    const images = await resizeImage(buffer)
    const uploadedKeys: string[] = []

    try {
      for (const size of ["original", "thumbnail", "medium"] as const) {
        await this.s3.send(
          new PutObjectCommand({
            Bucket: this.bucket,
            Key: keys[size],
            Body: images[size],
            ContentType: mimetype
          })
        )
        uploadedKeys.push(keys[size])
      }
    } catch (err) {
      if (uploadedKeys.length > 0) {
        await this.s3.send(
          new DeleteObjectsCommand({
            Bucket: this.bucket,
            Delete: {
              Objects: uploadedKeys.map((Key) => ({ Key })),
              Quiet: true
            }
          })
        )
      }
      throw err
    }

    return {
      originalUrl: `${this.publicUrl}/${keys.original}`,
      thumbnailUrl: `${this.publicUrl}/${keys.thumbnail}`,
      mediumUrl: `${this.publicUrl}/${keys.medium}`,
      publicId
    }
  }

  async delete(publicId: string): Promise<void> {
    if (!this.isValidUuid(publicId)) return

    const suffixes = ["-original", "-thumbnail", "-medium"]
    const extensions = [".jpg", ".png", ".webp"]

    const objects = suffixes.flatMap((suffix) =>
      extensions.map((ext) => ({ Key: `${publicId}${suffix}${ext}` }))
    )

    await this.s3.send(
      new DeleteObjectsCommand({
        Bucket: this.bucket,
        Delete: { Objects: objects, Quiet: true }
      })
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
