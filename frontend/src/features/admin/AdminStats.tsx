import { useEffect, useState } from "react"
import { Link } from "@tanstack/react-router"
import { adminApi } from "./api"
import type { AdminStats as Stats } from "./contract"

type StatCardProps = {
  label: string
  value: number
  week?: number
  month?: number
}

function StatCard({ label, value, week, month }: StatCardProps) {
  return (
    <div className="p-5 bg-white border border-gray-100 rounded-2xl">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-semibold text-gray-800">
        {value.toLocaleString("fr-FR")}
      </p>
      {week !== undefined && month !== undefined && (
        <p className="mt-2 text-xs text-gray-500">
          +{week} en 7 jours, +{month} en 30 jours
        </p>
      )}
    </div>
  )
}

type TopListProps = {
  title: string
  empty: string
  recipes: { _id: string; title: string; score: string }[]
}

function TopList({ title, empty, recipes }: TopListProps) {
  return (
    <section className="p-5 bg-white border border-gray-100 rounded-2xl">
      <h2 className="font-display text-lg font-semibold text-gray-800 mb-3">
        {title}
      </h2>
      {recipes.length === 0 ? (
        <p className="text-sm text-gray-500">{empty}</p>
      ) : (
        <ol className="space-y-2">
          {recipes.map((recipe, index) => (
            <li key={recipe._id} className="flex gap-3 text-sm">
              <span className="w-5 shrink-0 text-right text-gray-400">
                {index + 1}
              </span>
              <Link
                to="/recipes/$id"
                params={{ id: recipe._id }}
                className="min-w-0 flex-1 truncate text-gray-800 hover:text-warm-600"
              >
                {recipe.title}
              </Link>
              <span className="shrink-0 text-gray-500">{recipe.score}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

export default function AdminStats() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    adminApi
      .getStats()
      .then(setStats)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Erreur de chargement")
      )
  }, [])

  if (error) return <p className="py-12 text-center text-red-500">{error}</p>
  if (!stats) {
    return <p className="py-12 text-center text-gray-500">Chargement...</p>
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Utilisateurs"
          value={stats.usersCount}
          week={stats.newUsersThisWeek}
          month={stats.newUsersThisMonth}
        />
        <StatCard
          label="Recettes"
          value={stats.recipesCount}
          week={stats.newRecipesThisWeek}
          month={stats.newRecipesThisMonth}
        />
        <StatCard label="Avis" value={stats.reviewsCount} />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <TopList
          title="Les mieux notées"
          empty="Aucune recette notée pour le moment."
          recipes={stats.topRatedRecipes.map((recipe) => ({
            ...recipe,
            score: `${recipe.averageRating.toLocaleString("fr-FR")}/5 (${recipe.ratingsCount} avis)`
          }))}
        />
        <TopList
          title="Les plus ajoutées en favoris"
          empty="Aucun favori pour le moment."
          recipes={stats.topFavoritedRecipes.map((recipe) => ({
            ...recipe,
            score: `${recipe.favoritesCount} favori${recipe.favoritesCount > 1 ? "s" : ""}`
          }))}
        />
      </div>
    </div>
  )
}
