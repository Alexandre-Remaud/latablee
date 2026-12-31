import { useState } from "react"
import { Link } from "@tanstack/react-router"
import toast from "react-hot-toast"
import ConfirmDialog from "@/components/ConfirmDialog"
import { adminApi } from "./api"
import { formatDate } from "./formatDate"
import Pagination from "./Pagination"
import { usePage } from "./usePage"

export default function AdminReviews() {
  const { items, total, error, page, setPage, refresh } = usePage(
    adminApi.getReviews
  )
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleDelete() {
    if (!deletingId) return
    setDeletingId(null)
    try {
      await adminApi.deleteReview(deletingId)
      toast.success("Avis supprimé")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur")
    }
    refresh()
  }

  if (error) return <p className="py-12 text-center text-red-500">{error}</p>
  if (!items) {
    return <p className="py-12 text-center text-gray-500">Chargement...</p>
  }
  if (items.length === 0) {
    return (
      <p className="py-12 text-center text-gray-500">
        Aucun avis pour le moment.
      </p>
    )
  }

  return (
    <div>
      <div className="overflow-x-auto bg-white border border-gray-100 rounded-2xl">
        <table className="w-full text-sm text-left">
          <thead className="text-gray-500">
            <tr className="border-b border-gray-100">
              <th className="px-4 py-3 font-medium">Recette</th>
              <th className="px-4 py-3 font-medium">Auteur</th>
              <th className="px-4 py-3 font-medium">Note</th>
              <th className="px-4 py-3 font-medium">Commentaire</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map((review) => (
              <tr
                key={review._id}
                className="border-b border-gray-100 last:border-0 align-top"
              >
                <td className="px-4 py-3">
                  {review.recipe ? (
                    <Link
                      to="/recipes/$id"
                      params={{ id: review.recipe._id }}
                      className="font-medium text-gray-800 hover:text-warm-600"
                    >
                      {review.recipe.title}
                    </Link>
                  ) : (
                    <span className="text-gray-400">Recette supprimée</span>
                  )}
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {review.user?.name ?? "Compte supprimé"}
                </td>
                <td className="px-4 py-3 text-gray-600">{review.rating}/5</td>
                <td className="px-4 py-3 text-gray-600 min-w-60 break-words">
                  {review.comment}
                </td>
                <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                  {formatDate(review.createdAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setDeletingId(review._id)}
                    className="font-medium text-red-500 hover:text-red-600"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} total={total} onChange={setPage} />

      {deletingId && (
        <ConfirmDialog
          title="Supprimer cet avis ?"
          message="La note de la recette sera recalculée."
          onConfirm={handleDelete}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </div>
  )
}
