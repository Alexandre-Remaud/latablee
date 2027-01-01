import { beforeEach, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { ApiError } from "@/lib/api-client"
import LoginPage from "./Login"

const login = vi.fn()
const navigate = vi.fn()
vi.mock("@/features/auth/hooks", () => ({ useAuth: () => ({ login }) }))
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: string }) => (
    <a href={to}>{children}</a>
  ),
  useNavigate: () => navigate
}))

beforeEach(() => {
  vi.clearAllMocks()
  render(<LoginPage />)
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "carole@example.com" }
  })
  fireEvent.change(screen.getByLabelText("Mot de passe"), {
    target: { value: "Password1" }
  })
})

const submit = () =>
  fireEvent.click(screen.getByRole("button", { name: "Se connecter" }))

it("offers another link when the address is not confirmed", async () => {
  login.mockRejectedValue(new ApiError("À confirmer", 403))
  submit()

  expect(await screen.findByText("Renvoyer le mail")).toBeInTheDocument()
  expect(navigate).not.toHaveBeenCalled()
})

it("offers a new password, but no confirmation, on a wrong one", async () => {
  login.mockRejectedValue(new ApiError("Identifiants invalides", 401))
  submit()

  await vi.waitFor(() => expect(login).toHaveBeenCalled())
  expect(screen.queryByText("Renvoyer le mail")).not.toBeInTheDocument()
  expect(screen.getByText("Mot de passe oublié ?")).toHaveAttribute(
    "href",
    "/forgot-password"
  )
})
