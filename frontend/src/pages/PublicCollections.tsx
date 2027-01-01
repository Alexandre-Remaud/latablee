import { useEffect, useState, type FormEvent } from "react"
import { useNavigate } from "@tanstack/react-router"
import toast from "react-hot-toast"
import { collectionsApi } from "@/features/collections/api"
import CollectionCard from "@/features/collections/components/CollectionCard"
import CollectionTabs from "@/features/collections/components/CollectionTabs"
import type { PublicCollection } from "@/features/collections/contract"
import { usePageTitle } from "@/lib/usePageTitle"
import { Route } from "@/routes/collections/index"

const LIMIT = 21

export default function PublicCollections() {
  const { search = "" } = Route.useSearch()
  usePageTitle("Collections à découvrir")
  // A new search starts again from an empty list
  return <PublicCollectionsList key={search} search={search} />
}

function PublicCollectionsList({ search }: { search: string }) {
  const navigate = useNavigate()
  const [value, setValue] = useState(search)
  const [collections, setCollections] = useState<PublicCollection[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false
    collectionsApi
      .getPublic(search, 0, LIMIT)
      .then(({ data, total }) => {
        if (ignore) return
        setCollections(data)
        setTotal(total)
      })
      .catch((err) => {
        if (!ignore)
          setError(err instanceof Error ? err.message : "Erreur de chargement")
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [search])

  async function handleLoadMore() {
    setLoading(true)
    try {
      const page = await collectionsApi.getPublic(
        search,
        collections.length,
        LIMIT
      )
      // A collection published meanwhile moves the others to the next page
      setCollections((prev) => [
        ...prev,
        ...page.data.filter(({ _id }) => prev.every((c) => c._id !== _id))
      ])
      setTotal(page.total)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur de chargement")
    } finally {
      setLoading(false)
    }
  }

  function handleSearch(e: FormEvent) {
    e.preventDefault()
    void navigate({
      to: "/collections",
      search: value.trim() ? { search: value.trim() } : {}
    })
  }

  return (
    <div className="max-w-4xl mx-auto">
      <CollectionTabs />
      <h1 className="font-display text-2xl font-bold text-gray-800 mb-4">
        {search ? `Collections pour "${search}"` : "Collections à découvrir"}
      </h1>
      <form onSubmit={handleSearch} role="search" className="flex gap-3 mb-6">
        <input
          type="search"
          aria-label="Rechercher une collection"
          placeholder="Rechercher"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={100}
          className="input-field flex-1 min-w-0"
        />
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-warm-600 rounded-xl hover:bg-warm-700 transition-colors"
        >
          Chercher
        </button>
      </form>

      {error && <p className="text-center py-12 text-red-500">{error}</p>}

      {!error && collections.length === 0 && (
        <p className="text-center py-12 text-gray-500">
          {loading
            ? "Chargement des collections..."
            : search
              ? "Aucune collection ne correspond à cette recherche."
              : "Aucune collection publique pour le moment."}
        </p>
      )}

      <ul className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {collections.map((collection) => (
          <li key={collection._id}>
            <CollectionCard
              collection={collection}
              author={collection.authorName}
            />
          </li>
        ))}
      </ul>

      {collections.length < total && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loading}
            className="px-6 py-3 text-sm font-medium text-warm-700 bg-warm-50 border border-warm-200 rounded-xl hover:bg-warm-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Chargement..." : "Voir plus"}
          </button>
        </div>
      )}
    </div>
  )
}
