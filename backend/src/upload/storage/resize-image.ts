import { BadRequestException } from "@nestjs/common"
import sharp from "sharp"

sharp.concurrency(1)

const MAX_ORIGINAL_WIDTH = 1920
const THUMBNAIL_SIZE = { width: 300, height: 300 }
const MEDIUM_SIZE = { width: 800, height: 600 }
// A small file can hold a huge image: 60 million pixels is above what phones take
const MAX_PIXELS = 60_000_000

export type ImageSize = "original" | "thumbnail" | "medium"

// Also drops the metadata of the photo, such as the place where it was taken
export async function resizeImage(
  buffer: Buffer
): Promise<Record<ImageSize, Buffer>> {
  const image = () => sharp(buffer, { limitInputPixels: MAX_PIXELS }).rotate()

  try {
    // One at a time to limit memory usage
    const original = await image()
      .resize(MAX_ORIGINAL_WIDTH, undefined, {
        fit: "inside",
        withoutEnlargement: true
      })
      .toBuffer()
    const thumbnail = await image()
      .resize({ ...THUMBNAIL_SIZE, fit: "cover" })
      .toBuffer()
    const medium = await image()
      .resize({ ...MEDIUM_SIZE, fit: "inside" })
      .toBuffer()
    return { original, thumbnail, medium }
  } catch {
    throw new BadRequestException("Cette image est illisible ou trop grande.")
  }
}
