import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Link } from "@tanstack/react-router"
import toast from "react-hot-toast"
import { authApi } from "@/features/auth/api"
import AuthField from "@/features/auth/AuthField"
import {
  forgotPasswordSchema,
  type ForgotPasswordFormData
} from "@/features/auth/schema"

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema)
  })

  async function onSubmit({ email }: ForgotPasswordFormData) {
    try {
      await authApi.forgotPassword(email)
      setSentTo(email)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Le lien n'a pas pu partir"
      )
    }
  }

  return (
    <div className="auth mx-auto max-w-md px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">
        Mot de passe oublié
      </h1>

      {sentTo ? (
        <div role="status" className="space-y-3 text-gray-700">
          <p>
            Si un compte existe pour{" "}
            <strong className="break-all">{sentTo}</strong>, un email vient de
            partir. Ouvrez son lien dans l&apos;heure.
          </p>
          <p className="text-sm text-gray-500">
            Rien reçu ? Regardez dans les indésirables.
          </p>
          <button
            type="button"
            onClick={() => setSentTo(null)}
            className="text-sm font-medium text-warm-600 underline hover:text-warm-500"
          >
            Recommencer
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-6"
        >
          <p className="text-gray-600">
            Indiquez l&apos;adresse de votre compte : vous recevrez un lien pour
            choisir un nouveau mot de passe.
          </p>
          <AuthField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-warm-600 px-4 py-2 font-medium text-white hover:bg-warm-700 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:ring-offset-2 disabled:opacity-50"
          >
            {isSubmitting ? "Envoi..." : "Recevoir le lien"}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-gray-600">
        <Link
          to="/login"
          className="font-medium text-warm-600 hover:text-warm-500"
        >
          Retour à la connexion
        </Link>
      </p>
    </div>
  )
}
