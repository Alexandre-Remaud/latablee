import { createFileRoute } from "@tanstack/react-router"
import { MyProfile } from "@/features/profile"

type ProfileSearch = { tab?: "favorites" | "drafts" }

export const Route = createFileRoute("/profile")({
  validateSearch: ({ tab }: Record<string, unknown>): ProfileSearch => ({
    tab: tab === "favorites" || tab === "drafts" ? tab : undefined
  }),
  component: MyProfile
})
