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

  it("should refuse another format, whatever its first bytes", async () => {
    const svg = Buffer.from(
      '<!--    WEBP--><svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>'
    )

    await expect(resizeImage(svg)).rejects.toThrow(BadRequestException)
  })

  it("should refuse more photos than it can hold, then work again", async () => {
    const buffer = await photo(400, 400).jpeg().toBuffer()

    const results = await Promise.allSettled(
      Array.from({ length: 12 }, () => resizeImage(buffer))
    )

    expect(results.filter(({ status }) => status === "rejected")).toHaveLength(
      2
    )
    await expect(resizeImage(buffer)).resolves.toBeDefined()
  })

  it("should only accept a very large photo when it takes little memory", async () => {
    const large = photo(6000, 5000)

    await expect(
      resizeImage(await large.clone().jpeg().toBuffer())
    ).resolves.toBeDefined()
    for (const heavy of [
      large.clone().jpeg({ progressive: true }),
      large.clone().png()
    ]) {
      await expect(resizeImage(await heavy.toBuffer())).rejects.toThrow(
        BadRequestException
      )
    }
  })
})
