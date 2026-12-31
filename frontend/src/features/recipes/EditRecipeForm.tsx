import { useParams } from "@tanstack/react-router"
import Form from "@recipes/Form"
import RequireAuth from "@/features/auth/RequireAuth"

export default function EditRecipeForm() {
  const { id } = useParams({ from: "/recipes/$id_/edit" })

  return (
    <RequireAuth>
      <Form recipeId={id} />
    </RequireAuth>
  )
}
