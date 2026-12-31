import { createFileRoute } from "@tanstack/react-router"
import Form from "@recipes/Form"
import RequireAuth from "@/features/auth/RequireAuth"

function AddRecipePage() {
  return (
    <RequireAuth>
      <Form />
    </RequireAuth>
  )
}

export const Route = createFileRoute("/recipes/add")({
  component: AddRecipePage
})
