import { createFileRoute } from "@tanstack/react-router"
import CookingMode from "@/features/cooking/CookingMode"

type CookSearch = { servings?: number }

export const Route = createFileRoute("/recipes/$id_/cook")({
  validateSearch: (search: Record<string, unknown>): CookSearch => {
    const servings = Number(search.servings)
    return servings > 0 ? { servings } : {}
  },
  component: CookingMode
})
