import { apiFetch } from "@/lib/api-client"
import type { AuthResponse, RegisterResponse, User } from "./contract"

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000"

export class AuthError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "AuthError"
  }
}

export const authApi = {
  async register(data: { email: string; password: string; name: string }) {
    const response = await apiFetch<RegisterResponse>(
      `${API_URL}/auth/register`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data)
      }
    )
    return response
  },

  async login(data: { email: string; password: string }) {
    const response = await apiFetch<AuthResponse>(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data)
    })
    return response
  },

  async logout() {
    await apiFetch<{ message: string }>(`${API_URL}/auth/logout`, {
      method: "POST",
      credentials: "include"
    })
  },

  async forgotPassword(email: string) {
    await apiFetch<{ message: string }>(`${API_URL}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email })
    })
  },

  async resetPassword(token: string, password: string) {
    await apiFetch<{ message: string }>(`${API_URL}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ token, password })
    })
  },

  async resendConfirmation(email: string) {
    await apiFetch<{ message: string }>(`${API_URL}/auth/resend-confirmation`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email })
    })
  },

  async confirmEmail(token: string) {
    await apiFetch<{ message: string }>(`${API_URL}/auth/confirm-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ token })
    })
  },

  async getProfile(): Promise<User> {
    const response = await apiFetch<User>(`${API_URL}/auth/me`, {
      method: "GET",
      credentials: "include"
    })
    return response
  }
}
