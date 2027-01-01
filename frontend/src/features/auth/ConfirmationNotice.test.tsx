import { expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import ConfirmationNotice from "./ConfirmationNotice"
import { authApi } from "./api"

vi.mock("./api", () => ({ authApi: { resendConfirmation: vi.fn() } }))

it("names the address and sends another link", () => {
  vi.mocked(authApi.resendConfirmation).mockResolvedValue()
  render(<ConfirmationNotice email="carole@example.com" />)

  expect(screen.getByText("carole@example.com")).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "Renvoyer le lien" }))

  expect(authApi.resendConfirmation).toHaveBeenCalledWith("carole@example.com")
})
