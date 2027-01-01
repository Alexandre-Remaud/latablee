import { useEffect, useRef, useState, type ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import toast from "react-hot-toast"
import EmailAddress from "@/components/EmailAddress"

// The server sends at most 3 emails an hour to one address, the first one included
const MAX_RESENDS = 2
const RESEND_DELAY_MS = 30_000

type Props = {
  email: string
  children: ReactNode
  onResend: () => Promise<void>
  onChangeAddress: () => void
}

/** Takes the place of the form once an email with a link has left. */
export default function MailSent({
  email,
  children,
  onResend,
  onChangeAddress
}: Props) {
  const title = useRef<HTMLHeadingElement>(null)
  const [resends, setResends] = useState(0)
  const [isWaiting, setIsWaiting] = useState(false)

  // The form had the focus, and it is gone
  useEffect(() => title.current?.focus(), [])

  useEffect(() => {
    if (resends === 0 || resends >= MAX_RESENDS) return
    const timeout = setTimeout(() => setIsWaiting(false), RESEND_DELAY_MS)
    return () => clearTimeout(timeout)
  }, [resends])

  async function resend() {
    setIsWaiting(true)
    try {
      await onResend()
      setResends((count) => count + 1)
    } catch (error) {
      setIsWaiting(false)
      toast.error(
        error instanceof Error ? error.message : "Le mail n'a pas pu partir"
      )
    }
  }

  return (
    <div className="auth mx-auto max-w-md px-4 py-12">
      <h1
        ref={title}
        tabIndex={-1}
        className="mb-6 text-3xl font-bold text-gray-900"
      >
        Regardez vos mails
      </h1>

      <p className="mb-5 rounded-xl border border-gray-200 bg-white px-4 py-3 font-semibold text-gray-800">
        <EmailAddress value={email} />
      </p>
      <p className="text-gray-700">{children}</p>

      <p className="mt-6 text-sm text-gray-500">
        Rien reçu ? Regardez dans les indésirables.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          onClick={resend}
          disabled={isWaiting}
          className="min-h-11 rounded-xl border border-gray-300 px-4 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-60"
        >
          {isWaiting && resends > 0 ? "Mail renvoyé" : "Renvoyer le mail"}
        </button>
        <button
          type="button"
          onClick={onChangeAddress}
          className="min-h-11 text-sm font-medium text-warm-600 underline hover:text-warm-500"
        >
          Changer d&apos;adresse
        </button>
      </div>

      <p className="mt-10 text-sm">
        <Link
          to="/login"
          onClick={onChangeAddress}
          className="font-medium text-warm-600 hover:text-warm-500"
        >
          Retour à la connexion
        </Link>
      </p>
    </div>
  )
}
