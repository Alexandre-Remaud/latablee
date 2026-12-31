import { useEffect, type ReactNode } from "react"
import { useNavigate } from "@tanstack/react-router"
import { useAuth } from "./hooks"

export default function RequireAuth({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoading && !user) {
      void navigate({ to: "/login" })
    }
  }, [user, isLoading, navigate])

  if (isLoading || !user) {
    return null
  }

  return children
}
