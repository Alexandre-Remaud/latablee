import { createFileRoute } from "@tanstack/react-router"
import AdminReviews from "@/features/admin/AdminReviews"

export const Route = createFileRoute("/admin/reviews")({
  component: AdminReviews
})
