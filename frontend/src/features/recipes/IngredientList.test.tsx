import { describe, it, expect, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import IngredientList from "./IngredientList"
import { adjustIngredients } from "./adjustedIngredients"

const ingredients = adjustIngredients(
  [
    { name: "Farine", quantity: 500, unit: "g" },
    { name: "Œufs", quantity: 3, unit: "pcs" }
  ],
  { servings: 2, originalServings: 2 }
)

describe("IngredientList", () => {
  it("should let the reader pick another unit", () => {
    const onUnitChange = vi.fn()
    render(
      <IngredientList ingredients={ingredients} onUnitChange={onUnitChange} />
    )
    const unit = screen.getByLabelText("Unité pour Farine")
    expect(unit).toHaveDisplayValue("500 g")

    fireEvent.change(unit, { target: { value: "kg" } })
    expect(onUnitChange).toHaveBeenCalledWith(0, "kg")
  })

  it("should not offer a conversion for pieces", () => {
    render(<IngredientList ingredients={ingredients} onUnitChange={vi.fn()} />)
    expect(screen.queryByLabelText("Unité pour Œufs")).not.toBeInTheDocument()
    expect(screen.getByText("3 pièce(s)")).toBeInTheDocument()
  })
})
