import { apiFetch } from "@/lib/api-client"
import type { Role } from "@/features/auth/contract"
import type { AdminReview, AdminStats, AdminUser, Page } from "./contract"

const BASE = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/admin`

type UsersQuery = {
  search: string
  role: Role | ""
  skip: number
  limit: number
}

export const adminApi = {
  getStats() {
    return apiFetch<AdminStats>(`${BASE}/stats`, { credentials: "include" })
  },

  getUsers({ search, role, skip, limit }: UsersQuery) {
    const params = new URLSearchParams({
      skip: String(skip),
      limit: String(limit)
    })
    if (search) params.set("search", search)
    if (role) params.set("role", role)
    return apiFetch<Page<AdminUser>>(`${BASE}/users?${params}`, {
      credentials: "include"
    })
  },

  updateRole(id: string, role: Role) {
    return apiFetch<Omit<AdminUser, "recipesCount">>(
      `${BASE}/users/${id}/role`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role })
      }
    )
  },

  deleteUser(id: string) {
    return apiFetch<{ message: string }>(`${BASE}/users/${id}`, {
      method: "DELETE",
      credentials: "include"
    })
  },

  getReviews(skip: number, limit: number) {
    return apiFetch<Page<AdminReview>>(
      `${BASE}/reviews?skip=${skip}&limit=${limit}`,
      { credentials: "include" }
    )
  },

  deleteReview(id: string) {
    return apiFetch<{ message: string }>(`${BASE}/reviews/${id}`, {
      method: "DELETE",
      credentials: "include"
    })
  }
}
