import { useCallback, useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"
import { mealPlanApi } from "./api"
import type { Meal } from "./contract"

export function useMealPlan(weekStart: string) {
  const [meals, setMeals] = useState<Meal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // Saves replace the whole week: they must reach the server in order
  const lastSave = useRef<Promise<unknown>>(Promise.resolve())

  const load = useCallback(async () => {
    try {
      const plan = await mealPlanApi.getWeek(weekStart)
      setMeals(plan.meals)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de chargement")
    } finally {
      setLoading(false)
    }
  }, [weekStart])

  useEffect(() => {
    void load()
  }, [load])

  function saveMeals(next: Meal[]) {
    setMeals(next)
    lastSave.current = lastSave.current
      .then(() => mealPlanApi.save({ weekStart, meals: next }))
      .catch((err) => {
        toast.error(
          err instanceof Error
            ? err.message
            : "Le planning n'a pas été enregistré"
        )
        return load()
      })
  }

  async function createShoppingList() {
    await lastSave.current
    return mealPlanApi.createShoppingList(weekStart)
  }

  return { meals, loading, error, saveMeals, createShoppingList }
}
