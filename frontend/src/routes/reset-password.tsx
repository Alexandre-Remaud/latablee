import { createFileRoute } from "@tanstack/react-router"
import ResetPasswordPage from "@/pages/ResetPassword"

export const Route = createFileRoute("/reset-password")({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search.token === "string" ? search.token : ""
  }),
  component: Page
})

function Page() {
  return <ResetPasswordPage token={Route.useSearch().token} />
}
