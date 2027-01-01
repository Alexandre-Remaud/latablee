import { useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import toast from "react-hot-toast"
import { authApi } from "@/features/auth/api"
import { useAuth } from "@/features/auth/hooks"

/** The button keeps the programs that open the links of the emails from using this one. */
export default function ConfirmEmailPage({ token }: { token: string }) {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function confirm() {
    setIsLoading(true)
    setError(null)
    try {
      await authApi.confirmEmail(token)
      toast.success("Adresse confirmée")
      if (user) await refreshUser()
      await navigate({ to: user ? "/profile" : "/login" })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="auth mx-auto max-w-md px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">
        Confirmer mon adresse
      </h1>
      <p className="mb-6 text-gray-600">
        Un clic, et cette adresse est reliée à votre compte sur La tablée.
      </p>
      {error && (
        <div role="alert" className="mb-6 space-y-1 text-sm text-red-600">
          <p>{error}</p>
          <p>Connectez-vous pour recevoir un autre lien.</p>
        </div>
      )}
      <button
        type="submit"
        onClick={confirm}
        disabled={isLoading}
        className="w-full rounded-md bg-warm-600 px-4 py-2 font-medium text-white hover:bg-warm-700 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:ring-offset-2 disabled:opacity-50"
      >
        {isLoading ? "Confirmation..." : "Confirmer"}
      </button>
    </div>
  )
}
