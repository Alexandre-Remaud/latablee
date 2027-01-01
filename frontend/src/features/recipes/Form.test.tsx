import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { recipeService } from "@recipes/api"
import { recipePhotosService } from "@/features/recipe-photos/api"
import Form from "./Form"

const user = { _id: "me" }

vi.mock("@tanstack/react-router", () => {
  const navigate = vi.fn()
  return { useNavigate: () => navigate }
})
vi.mock("@/features/auth/hooks", () => ({ useAuth: () => ({ user }) }))
vi.mock("@/features/tags/hooks", () => ({ useTags: () => ({ data: [] }) }))
vi.mock("@/features/recipe-photos/api", () => ({
  recipePhotosService: { isAvailable: vi.fn(), read: vi.fn() }
}))
vi.mock("@recipes/api", () => ({
  recipeService: {
    getRecipe: vi.fn(),
    createRecipe: vi.fn(),
    updateRecipe: vi.fn()
  }
}))

const button = (name: string) => screen.queryByRole("button", { name })

describe("Recipe form", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(recipePhotosService.isAvailable).mockResolvedValue(false)
    vi.mocked(recipeService.createRecipe).mockResolvedValue({
      _id: "new"
    } as never)
  })

  it("saves a draft with only a title when Enter is pressed", async () => {
    const { container } = render(<Form />)
    fireEvent.submit(container.querySelector("form")!)
    await screen.findByText("Le nom de la recette est requis")
    expect(recipeService.createRecipe).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText("Nom de la recette"), {
      target: { value: "Soupe" }
    })
    fireEvent.submit(container.querySelector("form")!)

    await waitFor(() =>
      expect(recipeService.createRecipe).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Soupe", ingredients: [], steps: [] }),
        true
      )
    )
  })

  it("does not publish an incomplete recipe", async () => {
    render(<Form />)
    fireEvent.click(button("Publier la recette")!)

    await screen.findByText("La description est requise")
    expect(recipeService.createRecipe).not.toHaveBeenCalled()
  })

  it("has no draft button for a published recipe", async () => {
    vi.mocked(recipeService.getRecipe).mockResolvedValue({
      _id: "r1",
      userId: "me",
      title: "Soupe",
      description: "Chaude",
      ingredients: [],
      steps: []
    })
    render(<Form recipeId="r1" />)

    await screen.findByRole("button", { name: "Enregistrer les modifications" })
    expect(button("Enregistrer le brouillon")).toBeNull()
    expect(button("Publier la recette")).toBeNull()
  })

  describe("with a photo", () => {
    const photos = [new File(["x"], "page.jpg", { type: "image/jpeg" })]
    const choosePhoto = async () =>
      fireEvent.change(await screen.findByLabelText("Photos de la recette"), {
        target: { files: photos }
      })

    beforeEach(() => {
      vi.mocked(recipePhotosService.isAvailable).mockResolvedValue(true)
      vi.mocked(recipePhotosService.read).mockResolvedValue({
        title: "Soupe de mamie",
        description: "Une soupe.",
        category: "starter",
        difficulty: "medium",
        servings: 6,
        ingredients: [{ name: "Poireau", quantity: 2, unit: "pcs" }],
        steps: [{ instruction: "Cuire.", duration: 20, durationUnit: "min" }],
        tags: [],
        toCheck: ["Le nombre de poireaux est taché."]
      })
    })

    it("fills in the form, to be saved as a draft", async () => {
      render(<Form />)
      await choosePhoto()

      await screen.findByText("Le nombre de poireaux est taché.")
      fireEvent.click(button("Enregistrer le brouillon")!)
      await waitFor(() =>
        expect(recipeService.createRecipe).toHaveBeenCalledWith(
          expect.objectContaining({
            title: "Soupe de mamie",
            category: "starter",
            servings: 6,
            ingredients: [expect.objectContaining({ name: "Poireau" })],
            steps: [expect.objectContaining({ duration: 20, order: 1 })]
          }),
          true
        )
      )
    })

    it("asks before it replaces what is already typed", async () => {
      render(<Form />)
      fireEvent.change(screen.getByLabelText("Nom de la recette"), {
        target: { value: "Tarte" }
      })
      await choosePhoto()
      expect(recipePhotosService.read).not.toHaveBeenCalled()

      fireEvent.click(button("Remplacer")!)
      await screen.findByDisplayValue("Soupe de mamie")
    })

    it("is hidden from the other accounts", async () => {
      vi.mocked(recipePhotosService.isAvailable).mockResolvedValue(false)
      render(<Form />)

      await waitFor(() =>
        expect(recipePhotosService.isAvailable).toHaveBeenCalled()
      )
      expect(button("Choisir des photos")).toBeNull()
    })
  })
})
