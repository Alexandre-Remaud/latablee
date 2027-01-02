import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, fireEvent, render, screen } from "@testing-library/react"
import type { ReactNode } from "react"
import CookingSession from "./CookingSession"
import { ringAlarm } from "./alarm"
import type { Recipe } from "@recipes/contract"

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>
}))
vi.mock("./alarm", () => ({ unlockAlarm: vi.fn(), ringAlarm: vi.fn() }))

const recipe: Recipe = {
  _id: "1",
  title: "Tarte",
  description: "",
  servings: 4,
  ingredients: [{ name: "Pommes", quantity: 4, unit: "pcs" }],
  steps: [
    { order: 1, instruction: "Cuire la pâte", duration: 1 },
    { order: 2, instruction: "Éplucher", duration: 90, durationUnit: "sec" }
  ]
}

const click = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }))

describe("CookingSession", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.mocked(ringAlarm).mockClear()
  })
  afterEach(() => vi.useRealTimers())

  it("should keep several timers running and ring when one ends", () => {
    render(<CookingSession recipe={recipe} servings={4} />)
    click("Commencer")
    click("Démarrer")
    expect(screen.getByRole("timer")).toHaveTextContent("01:00")

    act(() => vi.advanceTimersByTime(20_000))
    expect(screen.getByRole("timer")).toHaveTextContent("00:40")

    click("Suivant")
    expect(screen.getByText("Éplucher")).toBeInTheDocument()
    click("Démarrer")
    expect(screen.getByRole("timer")).toHaveTextContent("01:30")
    expect(
      screen.getByRole("button", { name: /Étape 1 · 00:40/ })
    ).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(40_000))
    expect(ringAlarm).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("timer")).toHaveTextContent("00:50")

    click(/Étape 1 · terminé/)
    expect(screen.getByRole("alert")).toHaveTextContent("C'est prêt !")
  })

  it("should only start a timer when asked", () => {
    render(<CookingSession recipe={recipe} servings={4} />)
    click("Commencer")
    act(() => vi.advanceTimersByTime(5_000))
    expect(screen.getByRole("timer")).toHaveTextContent("01:00")
    click("Suivant")
    expect(screen.queryByRole("button", { name: /Étape 1/ })).toBeNull()
  })

  it("should show what each step uses, for the chosen servings", () => {
    const [first, second] = recipe.steps
    render(
      <CookingSession
        recipe={{
          ...recipe,
          ingredients: [
            ...recipe.ingredients,
            { name: "Huile", quantity: 0, unit: "tbsp" }
          ],
          steps: [
            first,
            {
              ...second,
              ingredients: [
                { ingredient: 0, quantity: 3 },
                { ingredient: 1, quantity: 0 }
              ]
            }
          ]
        }}
        servings={8}
      />
    )
    click("Commencer")
    expect(screen.queryByRole("list")).toBeNull()
    click("Suivant")
    expect(
      screen.getAllByRole("listitem").map((item) => item.textContent)
    ).toEqual(["6Pommes", "Huile"])
  })

  it("should not restart a paused timer when coming back to its step", () => {
    render(<CookingSession recipe={recipe} servings={4} />)
    click("Commencer")
    click("Démarrer")
    act(() => vi.advanceTimersByTime(20_000))
    click("Pause")
    click("Suivant")
    click("Précédent")
    act(() => vi.advanceTimersByTime(5_000))
    expect(screen.getByRole("timer")).toHaveTextContent("00:40")
  })

  it("should show the ingredients for the chosen servings and reach the end", () => {
    render(<CookingSession recipe={recipe} servings={8} />)
    click("Ingrédients")
    expect(screen.getByText("8 pièce(s)")).toBeInTheDocument()

    click("Commencer")
    click("Suivant")
    click("Terminer")
    expect(screen.getByText(/Bravo/)).toBeInTheDocument()
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "2"
    )
  })
})
