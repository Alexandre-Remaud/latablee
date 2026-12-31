import { createFileRoute } from "@tanstack/react-router"
import RequireAuth from "@/features/auth/RequireAuth"
import ShoppingLists from "@/pages/ShoppingLists"

function ShoppingListsPage() {
  return (
    <RequireAuth>
      <ShoppingLists />
    </RequireAuth>
  )
}

export const Route = createFileRoute("/shopping-lists/")({
  component: ShoppingListsPage
})
