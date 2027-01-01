import { useCallback, useEffect, useState } from "react"
import { Link } from "@tanstack/react-router"
import toast from "react-hot-toast"
import ConfirmDialog from "@/components/ConfirmDialog"
import { Role } from "@/features/auth/contract"
import { useAuth } from "@/features/auth/hooks"
import { adminApi } from "./api"
import type { AdminUser } from "./contract"
import { formatDate } from "./formatDate"
import Pagination from "./Pagination"
import { usePage } from "./usePage"

const SEARCH_DELAY_MS = 250

const ROLE_LABELS: Record<Role, string> = {
  [Role.USER]: "Utilisateur",
  [Role.ADMIN]: "Administrateur"
}

type PendingAction = { type: "role" | "delete"; user: AdminUser }

function getOtherRole(user: AdminUser) {
  return user.role === Role.ADMIN ? Role.USER : Role.ADMIN
}

export default function AdminUsers() {
  const { user: currentUser } = useAuth()
  const [input, setInput] = useState("")
  const [search, setSearch] = useState("")
  const [role, setRole] = useState<Role | "">("")
  const [pending, setPending] = useState<PendingAction | null>(null)

  useEffect(() => {
    const timeout = setTimeout(() => setSearch(input.trim()), SEARCH_DELAY_MS)
    return () => clearTimeout(timeout)
  }, [input])

  const load = useCallback(
    (skip: number, limit: number) =>
      adminApi.getUsers({ search, role, skip, limit }),
    [search, role]
  )
  const { items, total, error, page, setPage, refresh } = usePage(load)

  async function confirmAction() {
    if (!pending) return
    const { type, user } = pending
    setPending(null)
    try {
      if (type === "delete") {
        await adminApi.deleteUser(user._id)
        toast.success("Utilisateur supprimé")
      } else {
        await adminApi.updateRole(user._id, getOtherRole(user))
        toast.success("Rôle modifié")
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur")
    }
    refresh()
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={100}
          placeholder="Rechercher par nom ou email"
          aria-label="Rechercher par nom ou email"
          className="input-field sm:flex-1"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as Role | "")}
          aria-label="Filtrer par rôle"
          className="select-field sm:w-52"
        >
          <option value="">Tous les rôles</option>
          {Object.values(Role).map((value) => (
            <option key={value} value={value}>
              {ROLE_LABELS[value]}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="py-12 text-center text-red-500">{error}</p>}
      {!error && !items && (
        <p className="py-12 text-center text-gray-500">Chargement...</p>
      )}
      {!error && items?.length === 0 && (
        <p className="py-12 text-center text-gray-500">
          Aucun utilisateur trouvé.
        </p>
      )}
      {!error && !!items?.length && (
        <div className="overflow-x-auto bg-white border border-gray-100 rounded-2xl">
          <table className="w-full text-sm text-left">
            <thead className="text-gray-500">
              <tr className="border-b border-gray-100">
                <th className="px-4 py-3 font-medium">Nom</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Rôle</th>
                <th className="px-4 py-3 font-medium">Inscription</th>
                <th className="px-4 py-3 font-medium text-right">Recettes</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((user) => (
                <tr
                  key={user._id}
                  className="border-b border-gray-100 last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      to="/users/$id"
                      params={{ id: user._id }}
                      className="font-medium text-gray-800 hover:text-warm-600"
                    >
                      {user.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {user.email}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {ROLE_LABELS[user.role]}
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-right">
                    {user.recipesCount}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {user._id === currentUser?._id ? (
                      <span className="text-gray-400">Vous</span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setPending({ type: "role", user })}
                          className="font-medium text-warm-600 hover:text-warm-700"
                        >
                          {user.role === Role.ADMIN
                            ? "Retirer admin"
                            : "Nommer admin"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPending({ type: "delete", user })}
                          className="ml-4 font-medium text-red-500 hover:text-red-600"
                        >
                          Supprimer
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} total={total} onChange={setPage} />

      {pending?.type === "delete" && (
        <ConfirmDialog
          title={`Supprimer ${pending.user.name} ?`}
          message="Son compte, ses recettes, ses avis, ses favoris, ses collections, ses listes de courses et son planning seront supprimés définitivement."
          onConfirm={confirmAction}
          onCancel={() => setPending(null)}
        />
      )}
      {pending?.type === "role" && (
        <ConfirmDialog
          title="Changer le rôle ?"
          message={`${pending.user.name} aura le rôle « ${ROLE_LABELS[getOtherRole(pending.user)]} ».`}
          confirmLabel="Changer le rôle"
          onConfirm={confirmAction}
          onCancel={() => setPending(null)}
        />
      )}
    </div>
  )
}
