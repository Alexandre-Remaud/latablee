import { useEffect, useState } from "react"
import { Link } from "@tanstack/react-router"
import { profileApi } from "@/features/profile/api"

export default function RecipeAuthor({ userId }: { userId: string }) {
  const [author, setAuthor] = useState<{ userId: string; name: string }>()

  useEffect(() => {
    let ignore = false
    profileApi
      .getPublicProfile(userId)
      .then(({ name }) => {
        if (!ignore) setAuthor({ userId, name })
      })
      // The recipe can outlive its author's account
      .catch(() => {})
    return () => {
      ignore = true
    }
  }, [userId])

  if (author?.userId !== userId) return null

  return (
    <p className="rd-author">
      Par{" "}
      <Link to="/users/$id" params={{ id: userId }}>
        {author.name}
      </Link>
    </p>
  )
}
