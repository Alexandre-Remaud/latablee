import { apiFetch } from "@/lib/api-client"
import type { PhotoRecipe } from "./contract"

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000"
// Several pages can take more than a minute, after a slow upload
const READING_TIMEOUT = 180_000

export const recipePhotosService = {
  async isAvailable(): Promise<boolean> {
    const { isAvailable } = await apiFetch<{ isAvailable: boolean }>(
      `${API_URL}/recipe-photos`,
      { credentials: "include" }
    )
    return isAvailable
  },

  read(files: File[]): Promise<PhotoRecipe> {
    const body = new FormData()
    for (const file of files) body.append("files", file)
    return apiFetch<PhotoRecipe>(
      `${API_URL}/recipe-photos/read`,
      { method: "POST", credentials: "include", body },
      READING_TIMEOUT
    )
  }
}
