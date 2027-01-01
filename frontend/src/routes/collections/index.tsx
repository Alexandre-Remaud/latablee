import { createFileRoute } from "@tanstack/react-router"
import PublicCollections from "@/pages/PublicCollections"

type CollectionsSearch = { search?: string }

export const Route = createFileRoute("/collections/")({
  validateSearch: (search: Record<string, unknown>): CollectionsSearch => ({
    search: typeof search.search === "string" ? search.search : undefined
  }),
  component: PublicCollections
})
