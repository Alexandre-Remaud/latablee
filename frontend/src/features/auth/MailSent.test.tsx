import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { act, fireEvent, render, screen } from "@testing-library/react"
import MailSent from "./MailSent"

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: string }) => (
    <a href={to}>{children}</a>
  )
}))
vi.mock("react-hot-toast", () => ({ default: { error: vi.fn() } }))

const onResend = vi.fn()
const onChangeAddress = vi.fn()

beforeEach(() => {
  vi.useFakeTimers()
  vi.clearAllMocks()
  onResend.mockResolvedValue(undefined)
  render(
    <MailSent
      email="carole@example.com"
      onResend={onResend}
      onChangeAddress={onChangeAddress}
    >
      Le lien est parti.
    </MailSent>
  )
})
afterEach(() => vi.useRealTimers())

const resend = () =>
  act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Renvoyer le mail" }))
  })

it("says what happened, and lets the address be changed", () => {
  expect(screen.getByRole("heading")).toHaveFocus()
  expect(screen.getByText("carole@example.com")).toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "Changer d'adresse" }))
  expect(onChangeAddress).toHaveBeenCalled()
})

it("resends twice at most, with a pause", async () => {
  await resend()
  expect(screen.getByRole("button", { name: "Mail renvoyé" })).toBeDisabled()

  act(() => vi.advanceTimersByTime(30_000))
  await resend()
  act(() => vi.advanceTimersByTime(60_000))

  expect(screen.getByRole("button", { name: "Mail renvoyé" })).toBeDisabled()
  expect(onResend).toHaveBeenCalledTimes(2)
})

it("can be tried again at once after a failure", async () => {
  onResend.mockRejectedValueOnce(new Error("Panne"))
  await resend()

  expect(screen.getByRole("button", { name: "Renvoyer le mail" })).toBeEnabled()
})
