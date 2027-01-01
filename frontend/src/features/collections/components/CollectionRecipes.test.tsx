import type { ReactNode } from "react"
import { describe, it, expect, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import CollectionRecipes from "./CollectionRecipes"

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>
}))

const recipes = ["Quiche", "Soupe", "Tarte"].map((title) => ({
  _id: title,
  title
}))

function setup(isOwner = true) {
  const onMove = vi.fn()
  const onRemove = vi.fn()
  render(
    <CollectionRecipes
      recipes={recipes}
      isOwner={isOwner}
      onMove={onMove}
      onRemove={onRemove}
    />
  )
  return { onMove, onRemove }
}

describe("CollectionRecipes", () => {
  it("should move a recipe with the buttons", () => {
    const { onMove } = setup()

    fireEvent.click(screen.getByLabelText("Avancer Soupe"))
    fireEvent.click(screen.getByLabelText("Reculer Soupe"))

    expect(onMove.mock.calls).toEqual([
      [1, 0],
      [1, 2]
    ])
  })

  it("should not move the first recipe up nor the last one down", () => {
    setup()

    expect(screen.getByLabelText("Avancer Quiche")).toBeDisabled()
    expect(screen.getByLabelText("Reculer Tarte")).toBeDisabled()
  })

  it("should remove a recipe", () => {
    const { onRemove } = setup()

    fireEvent.click(screen.getByLabelText("Retirer Tarte de la collection"))

    expect(onRemove).toHaveBeenCalledWith("Tarte")
  })

  it("should only list the recipes to a visitor", () => {
    setup(false)

    expect(screen.getByText("Quiche")).toBeInTheDocument()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })
})
