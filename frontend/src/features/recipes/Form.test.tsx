import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { recipeService } from "@recipes/api"
import Form from "./Form"

const user = { _id: "me" }

vi.mock("@tanstack/react-router", () => {
  const navigate = vi.fn()
  return { useNavigate: () => navigate }
})
vi.mock("@/features/auth/hooks", () => ({ useAuth: () => ({ user }) }))
vi.mock("@/features/tags/hooks", () => ({ useTags: () => ({ data: [] }) }))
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
})
