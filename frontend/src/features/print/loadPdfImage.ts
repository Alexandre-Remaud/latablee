import type { PdfImage } from "./recipePdf"

export async function loadPdfImage(url: string): Promise<PdfImage> {
  // The <img> of the page may have cached a response without CORS headers
  const response = await fetch(url, { cache: "reload" })
  if (!response.ok) throw new Error(`Image indisponible (${response.status})`)
  const bitmap = await createImageBitmap(await response.blob())

  const canvas = document.createElement("canvas")
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const context = canvas.getContext("2d")!
  context.fillStyle = "white"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0)

  return {
    data: canvas.toDataURL("image/jpeg", 0.85),
    width: bitmap.width,
    height: bitmap.height
  }
}
