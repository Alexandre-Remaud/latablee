import { Fragment, useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import toast from "react-hot-toast"
import type { Recipe } from "@recipes/contract"
import AddMealModal from "./AddMealModal"
import EditMealModal from "./EditMealModal"
import MealCell from "./MealCell"
import type { Meal, MealSlot } from "./contract"
import { useMealPlan } from "./useMealPlan"
import {
  addDays,
  DAYS,
  formatDay,
  formatWeek,
  getDayIndex,
  getWeekStart,
  SLOTS,
  toIsoDay
} from "./week"

type Position = { day: number; slot: MealSlot }

const NAV_BUTTON_CLASS =
  "w-10 h-10 flex items-center justify-center text-gray-600 bg-white border border-gray-200 rounded-xl hover:border-warm-300 hover:text-warm-600 transition-colors"

export default function MealPlanner({ weekStart }: { weekStart: string }) {
  const navigate = useNavigate()
  const { meals, loading, error, saveMeals, createShoppingList } =
    useMealPlan(weekStart)
  const [adding, setAdding] = useState<Position | null>(null)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [generating, setGenerating] = useState(false)

  const today = toIsoDay(new Date())
  const isCurrentWeek = getWeekStart(today) === weekStart
  // Small screens show one day at a time
  const [visibleDay, setVisibleDay] = useState(
    isCurrentWeek ? getDayIndex(today) : 0
  )

  function goToWeek(week: string | undefined) {
    void navigate({ to: "/meal-plan", search: { week } })
  }

  function addMeal(recipe: Recipe, servings: number) {
    if (!adding) return
    const { _id, title, imageThumbnailUrl } = recipe
    saveMeals([
      ...meals,
      {
        ...adding,
        recipeId: _id,
        servings,
        recipe: { _id, title, imageThumbnailUrl }
      }
    ])
    setAdding(null)
  }

  function replaceMeal(index: number, meal: Meal) {
    saveMeals(meals.map((current, i) => (i === index ? meal : current)))
    setEditingIndex(null)
  }

  function removeMeal(index: number) {
    saveMeals(meals.filter((_, i) => i !== index))
    setEditingIndex(null)
  }

  async function handleShoppingList() {
    setGenerating(true)
    try {
      const list = await createShoppingList()
      toast.success("Liste de courses créée")
      void navigate({ to: "/shopping-lists/$id", params: { id: list._id } })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur")
      setGenerating(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <span className="w-6 h-px bg-warm-400" />
        <h1 className="font-display text-2xl font-bold text-gray-800">
          Planning de repas
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => goToWeek(addDays(weekStart, -7))}
          aria-label="Semaine précédente"
          className={NAV_BUTTON_CLASS}
        >
          ‹
        </button>
        <p className="font-medium text-gray-800" aria-live="polite">
          {formatWeek(weekStart)}
        </p>
        <button
          type="button"
          onClick={() => goToWeek(addDays(weekStart, 7))}
          aria-label="Semaine suivante"
          className={NAV_BUTTON_CLASS}
        >
          ›
        </button>
        {!isCurrentWeek && (
          <button
            type="button"
            onClick={() => goToWeek(undefined)}
            className="text-sm text-warm-600 hover:text-warm-700 underline underline-offset-2"
          >
            Cette semaine
          </button>
        )}
        <button
          type="button"
          onClick={handleShoppingList}
          disabled={generating || meals.length === 0}
          className="w-full sm:w-auto sm:ml-auto px-5 py-2.5 text-sm font-medium text-white bg-warm-600 rounded-xl hover:bg-warm-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {generating ? "Création..." : "Générer la liste de courses"}
        </button>
      </div>

      {loading && (
        <p className="text-center py-12 text-gray-500">
          Chargement du planning...
        </p>
      )}
      {error && <p className="text-center py-12 text-red-500">{error}</p>}

      {!loading && !error && (
        <>
          <div className="lg:hidden grid grid-cols-7 gap-1 mb-4">
            {DAYS.map((label, day) => (
              <button
                key={label}
                type="button"
                onClick={() => setVisibleDay(day)}
                aria-pressed={day === visibleDay}
                aria-label={label}
                className={`min-h-12 rounded-xl text-xs font-medium ${
                  day === visibleDay
                    ? "bg-warm-600 text-white"
                    : "bg-white text-gray-600 border border-gray-100"
                }`}
              >
                {label.slice(0, 3)}
                <span className="block">
                  {formatDay(addDays(weekStart, day), { day: "numeric" })}
                </span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-7 gap-2">
            {DAYS.map((label, day) => (
              <p
                key={label}
                className={`${day === visibleDay ? "" : "hidden"} lg:block text-sm font-medium ${
                  addDays(weekStart, day) === today
                    ? "text-warm-600"
                    : "text-gray-700"
                }`}
              >
                {label}{" "}
                {formatDay(addDays(weekStart, day), {
                  day: "numeric",
                  month: "short"
                })}
              </p>
            ))}
            {SLOTS.map(({ value: slot, label: slotLabel }) => (
              <Fragment key={slot}>
                <h2 className="lg:col-span-7 mt-3 text-sm font-semibold text-gray-500">
                  {slotLabel}
                </h2>
                {DAYS.map((dayLabel, day) => (
                  <div
                    key={dayLabel}
                    className={`${day === visibleDay ? "" : "hidden"} lg:block min-w-0`}
                  >
                    <MealCell
                      label={`${dayLabel}, ${slotLabel.toLowerCase()}`}
                      meals={meals
                        .map((meal, index) => ({ meal, index }))
                        .filter(
                          ({ meal }) => meal.day === day && meal.slot === slot
                        )}
                      onAdd={() => setAdding({ day, slot })}
                      onEdit={setEditingIndex}
                      onRemove={removeMeal}
                      onDropMeal={(index) =>
                        replaceMeal(index, { ...meals[index], day, slot })
                      }
                    />
                  </div>
                ))}
              </Fragment>
            ))}
          </div>
        </>
      )}

      {adding && (
        <AddMealModal
          title={`${DAYS[adding.day]}, ${SLOTS.find((s) => s.value === adding.slot)!.label.toLowerCase()}`}
          onAdd={addMeal}
          onClose={() => setAdding(null)}
        />
      )}
      {editingIndex !== null && (
        <EditMealModal
          meal={meals[editingIndex]}
          onSave={(meal) => replaceMeal(editingIndex, meal)}
          onRemove={() => removeMeal(editingIndex)}
          onClose={() => setEditingIndex(null)}
        />
      )}
    </div>
  )
}
