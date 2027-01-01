import type { ReactNode } from "react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import AdminTags from "./AdminTags"
import { tagsService } from "@/features/tags/api"

vi.mock("@/features/tags/api", () => ({
  tagsService: { getTags: vi.fn(), deleteTag: vi.fn() }
}))

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>
}))

describe("AdminTags", () => {
  beforeEach(() => {
    vi.mocked(tagsService.getTags).mockResolvedValue([
      { name: "hiver", count: 2 }
    ])
    vi.mocked(tagsService.deleteTag)
      .mockReset()
      .mockResolvedValue({ affectedRecipes: 2 })
  })

  it("should delete a tag once confirmed", async () => {
    render(<AdminTags />)

    fireEvent.click(await screen.findByLabelText("Supprimer le tag hiver"))
    expect(tagsService.deleteTag).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Supprimer" }))

    await waitFor(() =>
      expect(tagsService.deleteTag).toHaveBeenCalledWith("hiver")
    )
    await waitFor(() =>
      expect(screen.queryByText("hiver")).not.toBeInTheDocument()
    )
  })
})
