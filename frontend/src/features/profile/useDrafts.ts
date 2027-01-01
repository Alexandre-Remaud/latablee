import { useCallback, useEffect, useState } from "react"
import toast from "react-hot-toast"
import { profileApi } from "./api"
import type { UserRecipesResponse } from "./contract"

const LIMIT = 20

export function useDrafts(userId?: string) {
  const [drafts, setDrafts] = useState<UserRecipesResponse["data"]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async (skip: number) => {
    setLoading(true)
    try {
      const result = await profileApi.getMyDrafts(skip, LIMIT)
      setDrafts((prev) =>
        skip === 0 ? result.data : [...prev, ...result.data]
      )
      setTotal(result.total)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erreur lors du chargement"
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (userId) void load(0)
  }, [userId, load])

  return { drafts, total, loading, loadMore: () => load(drafts.length) }
}
