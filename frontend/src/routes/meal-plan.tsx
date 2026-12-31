import { createFileRoute } from "@tanstack/react-router"
import RequireAuth from "@/features/auth/RequireAuth"
import MealPlanner from "@/features/meal-plan/MealPlanner"
import { getWeekStart, parseWeek, toIsoDay } from "@/features/meal-plan/week"

type MealPlanSearch = { week?: string }

function MealPlanPage() {
  const { week } = Route.useSearch()
  const weekStart = week ?? getWeekStart(toIsoDay(new Date()))

  return (
    <RequireAuth>
      <MealPlanner key={weekStart} weekStart={weekStart} />
    </RequireAuth>
  )
}

export const Route = createFileRoute("/meal-plan")({
  validateSearch: (search: Record<string, unknown>): MealPlanSearch => ({
    week: parseWeek(search.week)
  }),
  component: MealPlanPage
})
