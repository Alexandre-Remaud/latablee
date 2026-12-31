import { useEffect, useState } from "react"
import type { Page } from "./contract"

export const PAGE_SIZE = 20

// `load` must be memoized: a new function means new filters, so a new list
export function usePage<T>(
  load: (skip: number, limit: number) => Promise<Page<T>>
) {
  const [result, setResult] = useState<Page<T> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(0)
  const [previousLoad, setPreviousLoad] = useState(() => load)
  const [version, setVersion] = useState(0)

  if (previousLoad !== load) {
    setPreviousLoad(() => load)
    setPage(0)
  }

  useEffect(() => {
    let isStale = false
    load(page * PAGE_SIZE, PAGE_SIZE)
      .then((next) => {
        if (isStale) return
        if (next.data.length === 0 && page > 0) {
          // The last item of the last page was deleted
          setPage(Math.max(0, Math.ceil(next.total / PAGE_SIZE) - 1))
          return
        }
        setResult(next)
        setError(null)
      })
      .catch((err) => {
        if (isStale) return
        setError(err instanceof Error ? err.message : "Erreur de chargement")
      })
    return () => {
      isStale = true
    }
  }, [load, page, version])

  return {
    items: result?.data,
    total: result?.total ?? 0,
    error,
    page,
    setPage,
    refresh: () => setVersion((current) => current + 1)
  }
}
