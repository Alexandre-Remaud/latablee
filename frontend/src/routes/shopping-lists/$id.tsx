import { createFileRoute } from "@tanstack/react-router"
import RequireAuth from "@/features/auth/RequireAuth"
import ShoppingListDetail from "@/features/shopping-lists/ShoppingListDetail"

function ShoppingListDetailPage() {
  const { id } = Route.useParams()
  return (
    <RequireAuth>
      <ShoppingListDetail listId={id} />
    </RequireAuth>
  )
}

export const Route = createFileRoute("/shopping-lists/$id")({
  component: ShoppingListDetailPage
})
