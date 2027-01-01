import { Link } from "@tanstack/react-router"
import type { useDrafts } from "../useDrafts"

export default function DraftList({
  drafts,
  total,
  loading,
  loadMore
}: ReturnType<typeof useDrafts>) {
  if (drafts.length === 0) {
    return (
      <p className="text-center py-8 text-gray-500">
        {loading ? "Chargement..." : "Vous n'avez aucun brouillon."}
      </p>
    )
  }

  return (
    <>
      <ul className="grid gap-4">
        {drafts.map((draft) => (
          <li
            key={draft._id}
            className="bg-white border border-gray-100 rounded-xl p-5 hover:shadow-sm transition-shadow"
          >
            <Link
              to="/recipes/$id"
              params={{ id: draft._id }}
              className="flex items-start gap-4"
            >
              {draft.imageThumbnailUrl && (
                <img
                  src={draft.imageThumbnailUrl}
                  alt={draft.title}
                  className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                  loading="lazy"
                />
              )}
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-lg font-semibold text-gray-800 truncate">
                  {draft.title}
                </h3>
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                  {draft.description || "Sans description"}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {drafts.length < total && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-warm-700 bg-warm-50 border border-warm-200 rounded-xl hover:bg-warm-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Chargement..." : "Voir plus"}
          </button>
        </div>
      )}
    </>
  )
}
