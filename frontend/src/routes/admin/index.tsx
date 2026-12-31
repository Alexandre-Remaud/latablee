import { createFileRoute } from "@tanstack/react-router"
import AdminStats from "@/features/admin/AdminStats"

export const Route = createFileRoute("/admin/")({
  component: AdminStats
})
