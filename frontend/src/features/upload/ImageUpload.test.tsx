import { describe, it, expect, vi, beforeEach } from "vitest"
import { useState } from "react"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import ImageUpload from "./ImageUpload"
import { uploadService } from "./api"
import type { UploadResult } from "./contract"

vi.mock("./api", () => ({
  uploadService: { uploadImage: vi.fn(), deleteImage: vi.fn() }
}))

const image: UploadResult = {
  originalUrl: "http://localhost/o.jpg",
  thumbnailUrl: "http://localhost/t.jpg",
  mediumUrl: "http://localhost/m.jpg",
  publicId: "uuid-123"
}

function Field({ initial }: { initial: UploadResult | null }) {
  const [value, setValue] = useState(initial)
  return <ImageUpload value={value} onChange={setValue} />
}

describe("ImageUpload", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    URL.createObjectURL = vi.fn(() => "blob:preview")
  })

  it("should leave a saved image on the server when it is removed", () => {
    render(<Field initial={image} />)

    fireEvent.click(screen.getByLabelText("Supprimer l'image"))

    expect(uploadService.deleteImage).not.toHaveBeenCalled()
    expect(screen.queryByAltText("Aperçu")).toBeNull()
  })

  it("should delete an image uploaded in this form when it is removed", async () => {
    vi.mocked(uploadService.uploadImage).mockResolvedValue(image)
    const { container } = render(<Field initial={null} />)

    fireEvent.change(container.querySelector("input[type=file]")!, {
      target: { files: [new File(["x"], "a.jpg", { type: "image/jpeg" })] }
    })
    fireEvent.click(await screen.findByLabelText("Supprimer l'image"))

    await waitFor(() =>
      expect(uploadService.deleteImage).toHaveBeenCalledWith("uuid-123")
    )
  })
})
