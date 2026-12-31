import { describe, it, expect } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import IngredientList from "./IngredientList"

const ingredients = [
  { name: "Farine", quantity: 500, unit: "g" },
  { name: "Œufs", quantity: 3, unit: "pcs" }
]

describe("IngredientList", () => {
  it("should combine unit conversion and servings adjustment", () => {
    const { rerender } = render(
      <IngredientList
        ingredients={ingredients}
        servings={2}
        originalServings={2}
      />
    )
    const unit = screen.getByLabelText("Unité pour Farine")
    expect(unit).toHaveDisplayValue("500 g")

    fireEvent.change(unit, { target: { value: "kg" } })
    expect(unit).toHaveDisplayValue("0,5 kg")

    rerender(
      <IngredientList
        ingredients={ingredients}
        servings={3}
        originalServings={2}
      />
    )
    expect(unit).toHaveDisplayValue("0,75 kg")
    expect(screen.getByText("4 ½ pièce(s)")).toBeInTheDocument()
  })

  it("should not offer a conversion for pieces", () => {
    render(
      <IngredientList
        ingredients={ingredients}
        servings={2}
        originalServings={2}
      />
    )
    expect(screen.queryByLabelText("Unité pour Œufs")).not.toBeInTheDocument()
  })
})
