import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Link, useNavigate } from "@tanstack/react-router"
import toast from "react-hot-toast"
import { authApi } from "@/features/auth/api"
import AuthField from "@/features/auth/AuthField"
import {
  resetPasswordSchema,
  type ResetPasswordFormData
} from "@/features/auth/schema"

export default function ResetPasswordPage({ token }: { token: string }) {
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting }
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema)
  })

  async function onSubmit({ password }: ResetPasswordFormData) {
    try {
      await authApi.resetPassword(token, password)
      toast.success("Mot de passe changé, vous pouvez vous connecter")
      await navigate({ to: "/login" })
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "Erreur"
      })
    }
  }

  return (
    <div className="auth mx-auto max-w-md px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">
        Nouveau mot de passe
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <AuthField
          id="password"
          label="Nouveau mot de passe"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <AuthField
          id="confirmation"
          label="Le même, pour vérifier"
          type="password"
          autoComplete="new-password"
          error={errors.confirmation?.message}
          {...register("confirmation")}
        />
        {errors.root && (
          <div role="alert" className="space-y-1 text-sm text-red-600">
            <p>{errors.root.message}</p>
            <Link to="/forgot-password" className="underline">
              Demander un autre lien
            </Link>
          </div>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-md bg-warm-600 px-4 py-2 font-medium text-white hover:bg-warm-700 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {isSubmitting ? "Enregistrement..." : "Changer le mot de passe"}
        </button>
      </form>
    </div>
  )
}
