import type { ReactNode } from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { collectionsApi } from "@/features/collections/api"
import PublicCollections from "./PublicCollections"

const mocks = vi.hoisted(() => ({
  search: {} as { search?: string },
  navigate: vi.fn()
}))

vi.mock("@/routes/collections/index", () => ({
  Route: { useSearch: () => mocks.search }
}))
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
  useNavigate: () => mocks.navigate
}))
vi.mock("@/features/auth/hooks", () => ({ useAuth: () => ({ user: null }) }))
vi.mock("@/features/collections/api", () => ({
  collectionsApi: { getPublic: vi.fn() }
}))

const collection = (name: string) => ({
  _id: name,
  userId: "u1",
  name,
  isPublic: true,
  recipeIds: ["r1"],
  authorName: "Carole",
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01"
})

describe("PublicCollections", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.search = {}
  })

  it("lists the collections with their author, then the next ones", async () => {
    vi.mocked(collectionsApi.getPublic)
      .mockResolvedValueOnce({ data: [collection("Noël")], total: 2 })
      .mockResolvedValueOnce({
        data: [collection("Noël"), collection("Été")],
        total: 2
      })
    render(<PublicCollections />)

    expect(await screen.findByText("1 recette, par Carole")).toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "Voir plus" }))

    expect(await screen.findByText("Été")).toBeVisible()
    expect(screen.getAllByText("Noël")).toHaveLength(1)
    expect(collectionsApi.getPublic).toHaveBeenLastCalledWith("", 1, 21)
    expect(screen.queryByRole("button", { name: "Voir plus" })).toBeNull()
  })

  it("searches from the address", async () => {
    mocks.search = { search: "pâques" }
    vi.mocked(collectionsApi.getPublic).mockResolvedValue({
      data: [],
      total: 0
    })
    render(<PublicCollections />)

    expect(await screen.findByText(/Aucune collection ne corr/)).toBeVisible()
    expect(collectionsApi.getPublic).toHaveBeenCalledWith("pâques", 0, 21)

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: " été " }
    })
    fireEvent.click(screen.getByRole("button", { name: "Chercher" }))
    expect(mocks.navigate).toHaveBeenCalledWith({
      to: "/collections",
      search: { search: "été" }
    })
  })

  it("says when the list cannot be loaded", async () => {
    vi.mocked(collectionsApi.getPublic).mockRejectedValue(new Error("Panne"))
    render(<PublicCollections />)

    expect(await screen.findByText("Panne")).toBeVisible()
  })
})
