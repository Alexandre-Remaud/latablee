import { Link } from "@tanstack/react-router"
import { useAuth } from "@/features/auth/hooks"

const TABS = [
  ["/collections/mine", "Mes collections"],
  ["/collections", "Découvrir"]
] as const

/** Visitors only have the public collections, so they get no tabs. */
export default function CollectionTabs() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <nav aria-label="Collections" className="flex gap-2 mb-6">
      {TABS.map(([to, label]) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: true, includeSearch: false }}
          className="px-4 py-2 text-sm font-medium rounded-full border transition-colors"
          activeProps={{
            className: "bg-warm-600 text-white border-warm-600"
          }}
          inactiveProps={{
            className:
              "bg-white text-gray-600 border-gray-200 hover:border-warm-400"
          }}
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}
