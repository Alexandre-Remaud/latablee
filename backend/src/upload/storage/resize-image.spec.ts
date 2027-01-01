import { BadRequestException } from "@nestjs/common"
import sharp from "sharp"
import { resizeImage } from "./resize-image"

const photo = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: "red" } })

describe("resizeImage", () => {
  it("should make the three sizes, without the metadata", async () => {
    const buffer = await photo(2400, 1200)
      .jpeg()
      .withExif({ IFD0: { Copyright: "me" } })
      .toBuffer()

    const sizes = await resizeImage(buffer)

    const original = await sharp(sizes.original).metadata()
    const thumbnail = await sharp(sizes.thumbnail).metadata()
    const medium = await sharp(sizes.medium).metadata()
    expect([original.width, original.height]).toEqual([1920, 960])
    expect([thumbnail.width, thumbnail.height]).toEqual([300, 300])
    expect([medium.width, medium.height]).toEqual([800, 400])
    expect(original.exif).toBeUndefined()
  })

  it("should refuse a damaged file", async () => {
    const buffer = await photo(400, 400).jpeg().toBuffer()

    await expect(resizeImage(buffer.subarray(0, 200))).rejects.toThrow(
      BadRequestException
    )
  })

  it("should refuse an image with too many pixels", async () => {
    const buffer = await photo(10000, 7000).png().toBuffer()

    await expect(resizeImage(buffer)).rejects.toThrow(BadRequestException)
  })
})
