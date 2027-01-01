import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { formatDuration } from "./duration"
import RecipeFacts from "./RecipeFacts"

describe("formatDuration", () => {
  it.each([
    [45, "45 min"],
    [60, "1 h"],
    [65, "1 h 05"],
    [245, "4 h 05"]
  ])("writes %i minutes as %s", (minutes, text) => {
    expect(formatDuration(minutes)).toBe(text)
  })
})

describe("RecipeFacts", () => {
  it("shows the category, the total time and the rating", () => {
    const { container } = render(
      <RecipeFacts
        recipe={{
          category: "dessert",
          prepTime: 30,
          cookTime: 45,
          averageRating: 4.8
        }}
      />
    )
    expect(container).toHaveTextContent("Dessert1 h 15Note : 4,8")
  })

  it("leaves out what is unknown", () => {
    const { container } = render(<RecipeFacts recipe={{}} />)
    expect(container.querySelector("p")).toBeEmptyDOMElement()
  })
})
