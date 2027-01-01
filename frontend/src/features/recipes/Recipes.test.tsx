import { fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { recipeService } from "@recipes/api"
import { tagsService } from "@/features/tags/api"
import Recipes from "./Recipes"

const search = vi.hoisted(() => ({ current: {} as { tags?: string } }))

vi.mock("@/routes/recipes/index", () => ({
  Route: { useSearch: () => search.current }
}))
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
  useNavigate: () => vi.fn()
}))
vi.mock("@recipes/api", () => ({ recipeService: { getRecipes: vi.fn() } }))
vi.mock("@/features/tags/api", () => ({
  tagsService: { getPopularTags: vi.fn() }
}))

describe("Recipes filters", () => {
  beforeEach(() => {
    search.current = {}
    vi.mocked(recipeService.getRecipes).mockResolvedValue({
      data: [],
      total: 0
    } as never)
  })

  it("hides the tag filter when there are no tags", async () => {
    vi.mocked(tagsService.getPopularTags).mockResolvedValue([])
    render(<Recipes />)

    await screen.findByText("Aucune recette pour le moment.")
    expect(screen.queryByRole("button", { name: /Filtrer par tag/ })).toBeNull()
    expect(screen.getByRole("combobox", { name: "Trier par" })).toBeVisible()
  })

  it("lists the tags when there are some", async () => {
    vi.mocked(tagsService.getPopularTags).mockResolvedValue([
      { name: "hiver", count: 2 }
    ] as never)
    render(<Recipes />)

    fireEvent.click(
      await screen.findByRole("button", { name: /Filtrer par tag/ })
    )
    expect(screen.getByRole("button", { name: "hiver" })).toBeVisible()
  })

  it("keeps the filter for a tag chosen in the address", async () => {
    search.current = { tags: "hiver" }
    vi.mocked(tagsService.getPopularTags).mockResolvedValue([])
    render(<Recipes />)

    await screen.findByText(/Aucune recette ne correspond/)
    expect(
      screen.getByRole("button", { name: /Filtrer par tag/ })
    ).toBeVisible()
  })
})
