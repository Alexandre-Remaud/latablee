import { useEffect } from "react"
import { Link, Outlet, useNavigate } from "@tanstack/react-router"
import RequireAuth from "@/features/auth/RequireAuth"
import { Role } from "@/features/auth/contract"
import { useAuth } from "@/features/auth/hooks"

const TABS = [
  { to: "/admin", label: "Statistiques" },
  { to: "/admin/users", label: "Utilisateurs" },
  { to: "/admin/reviews", label: "Avis" }
] as const

export default function AdminLayout() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const isForbidden = !!user && user.role !== Role.ADMIN

  useEffect(() => {
    if (isForbidden) void navigate({ to: "/", replace: true })
  }, [isForbidden, navigate])

  if (isForbidden) return null

  return (
    <RequireAuth>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <span className="w-6 h-px bg-warm-400" />
          <h1 className="font-display text-2xl font-bold text-gray-800">
            Administration
          </h1>
        </div>
        <nav
          aria-label="Administration"
          className="flex gap-2 mb-6 border-b border-gray-200"
        >
          {TABS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              className="px-3 py-2 -mb-px text-sm font-medium border-b-2"
              activeProps={{ className: "border-warm-600 text-warm-600" }}
              inactiveProps={{
                className:
                  "border-transparent text-gray-500 hover:text-gray-800"
              }}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Outlet />
      </div>
    </RequireAuth>
  )
}
