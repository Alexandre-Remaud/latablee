import { createFileRoute } from "@tanstack/react-router"
import ConfirmEmailPage from "@/pages/ConfirmEmail"

export const Route = createFileRoute("/confirm-email")({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search.token === "string" ? search.token : ""
  }),
  component: Page
})

function Page() {
  return <ConfirmEmailPage token={Route.useSearch().token} />
}
