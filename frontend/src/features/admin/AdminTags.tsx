import { useEffect, useState } from "react"
import { Link } from "@tanstack/react-router"
import toast from "react-hot-toast"
import ConfirmDialog from "@/components/ConfirmDialog"
import { tagsService } from "@/features/tags/api"
import type { Tag } from "@/features/tags/types"

export default function AdminTags() {
  const [tags, setTags] = useState<Tag[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Tag | null>(null)

  useEffect(() => {
    tagsService
      .getTags()
      .then(setTags)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Erreur de chargement")
      )
  }, [])

  async function handleDelete({ name }: Tag) {
    setDeleting(null)
    try {
      await tagsService.deleteTag(name)
      setTags((prev) => prev?.filter((tag) => tag.name !== name) ?? null)
      toast.success("Tag supprimé")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur")
    }
  }

  if (error) return <p className="py-12 text-center text-red-500">{error}</p>
  if (!tags) {
    return <p className="py-12 text-center text-gray-500">Chargement...</p>
  }
  if (tags.length === 0) {
    return (
      <p className="py-12 text-center text-gray-500">
        Aucun tag pour le moment.
      </p>
    )
  }

  return (
    <div>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8">
        {tags.map((tag) => (
          <li
            key={tag.name}
            className="flex items-center gap-3 py-2 border-b border-gray-100"
          >
            <Link
              to="/recipes"
              search={{ tags: tag.name }}
              className="font-medium text-gray-800 hover:text-warm-600"
            >
              {tag.name}
            </Link>
            <span className="text-sm text-gray-500">
              {tag.count} recette{tag.count > 1 ? "s" : ""}
            </span>
            <button
              type="button"
              onClick={() => setDeleting(tag)}
              aria-label={`Supprimer le tag ${tag.name}`}
              className="ml-auto text-sm font-medium text-red-500 hover:text-red-600"
            >
              Supprimer
            </button>
          </li>
        ))}
      </ul>

      {deleting && (
        <ConfirmDialog
          title={`Supprimer le tag « ${deleting.name} » ?`}
          message={`Il sera retiré de ${deleting.count} recette${deleting.count > 1 ? "s" : ""}.`}
          onConfirm={() => handleDelete(deleting)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  )
}
