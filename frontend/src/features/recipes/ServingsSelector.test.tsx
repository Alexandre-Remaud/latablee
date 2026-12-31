import { describe, it, expect, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import ServingsSelector from "./ServingsSelector"

describe("ServingsSelector", () => {
  it("should show the original servings and reset to them once adjusted", () => {
    const onChange = vi.fn()
    render(
      <ServingsSelector servings={4} originalServings={2} onChange={onChange} />
    )
    expect(screen.getByText("(original : 2)")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Réinitialiser" }))
    expect(onChange).toHaveBeenCalledWith(2)
  })

  it("should not go below one serving", () => {
    render(
      <ServingsSelector servings={1} originalServings={1} onChange={vi.fn()} />
    )
    expect(
      screen.getByRole("button", { name: "Retirer une portion" })
    ).toBeDisabled()
    expect(screen.queryByText("Réinitialiser")).not.toBeInTheDocument()
  })
})
