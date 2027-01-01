import {
  BadRequestException,
  ServiceUnavailableException
} from "@nestjs/common"
import sharp from "sharp"

sharp.concurrency(1)
// Only the formats that the site accepts
sharp.block({ operation: ["VipsForeignLoad"] })
sharp.unblock({
  operation: [
    "VipsForeignLoadJpegBuffer",
    "VipsForeignLoadPngBuffer",
    "VipsForeignLoadWebpBuffer"
  ]
})

const ORIGINAL_SIZE = { width: 1920, height: 2880 }
const THUMBNAIL_SIZE = { width: 300, height: 300 }
const MEDIUM_SIZE = { width: 800, height: 600 }
// A JPEG is reduced while it is read, but a progressive one is first held whole, in a form that
// takes more memory than the pixels. PNG and WebP are held whole too.
const MAX_JPEG_PIXELS = 60_000_000
const MAX_PROGRESSIVE_PIXELS = 12_500_000
const MAX_PIXELS = 25_000_000
const TIMEOUT = { seconds: 10 }
const MAX_WAITING = 10

export type ImageSize = "original" | "thumbnail" | "medium"
type Images = Record<ImageSize, Buffer>

let waiting = 0
let last: Promise<unknown> = Promise.resolve()

// One photo at a time for the whole site, to limit the memory used
export async function resizeImage(buffer: Buffer): Promise<Images> {
  if (waiting >= MAX_WAITING) {
    throw new ServiceUnavailableException(
      "Trop de photos en cours d'envoi, réessayez dans un instant."
    )
  }
  waiting++
  const images = last.then(() => resize(buffer))
  last = images.catch(() => undefined)
  try {
    return await images
  } finally {
    waiting--
  }
}

// Also drops the metadata of the photo, such as the place where it was taken
async function resize(buffer: Buffer): Promise<Images> {
  try {
    const { format, isProgressive } = await sharp(buffer, {
      limitInputPixels: MAX_JPEG_PIXELS
    }).metadata()
    const limitInputPixels =
      format !== "jpeg"
        ? MAX_PIXELS
        : isProgressive
          ? MAX_PROGRESSIVE_PIXELS
          : MAX_JPEG_PIXELS

    const original = await sharp(buffer, { limitInputPixels })
      .rotate()
      .resize({ ...ORIGINAL_SIZE, fit: "inside", withoutEnlargement: true })
      .timeout(TIMEOUT)
      .toBuffer()
    const thumbnail = await sharp(original)
      .resize({ ...THUMBNAIL_SIZE, fit: "cover" })
      .timeout(TIMEOUT)
      .toBuffer()
    const medium = await sharp(original)
      .resize({ ...MEDIUM_SIZE, fit: "inside" })
      .timeout(TIMEOUT)
      .toBuffer()
    return { original, thumbnail, medium }
  } catch {
    throw new BadRequestException("Cette image est illisible ou trop grande.")
  }
}
