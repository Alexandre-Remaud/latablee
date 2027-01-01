import { useState } from "react"
import toast from "react-hot-toast"
import { authApi } from "./api"

/** Shown until the address of a new account is confirmed. */
export default function ConfirmationNotice({ email }: { email: string }) {
  const [isSending, setIsSending] = useState(false)

  async function resend() {
    setIsSending(true)
    try {
      await authApi.resendConfirmation(email)
      toast.success("Un nouveau lien est parti")
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Le lien n'a pas pu partir"
      )
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div
      role="status"
      className="space-y-3 rounded-xl border border-gray-200 bg-white p-5 text-gray-700"
    >
      <p>
        Ouvrez le lien envoyé à <strong className="break-all">{email}</strong>{" "}
        pour confirmer votre adresse, puis connectez-vous. Il est valable
        24&nbsp;heures.
      </p>
      <p className="text-sm text-gray-500">
        Rien reçu ? Regardez dans les indésirables.
      </p>
      <button
        type="button"
        onClick={resend}
        disabled={isSending}
        className="text-sm font-medium text-warm-600 underline hover:text-warm-500 disabled:opacity-50"
      >
        {isSending ? "Envoi..." : "Renvoyer le lien"}
      </button>
    </div>
  )
}
