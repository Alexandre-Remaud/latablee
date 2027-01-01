import { useEffect, useState } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useNavigate } from "@tanstack/react-router"
import toast from "react-hot-toast"
import { useAuth } from "@/features/auth/hooks"
import { recipeFormSchema, type RecipeFormData } from "@recipes/schema"
import { createIngredient } from "@recipes/factories/ingredient.factory"
import { createStep } from "@recipes/factories/step.factory"
import { recipeService } from "@recipes/api"
import { ApiError, NetworkError } from "@/lib/api-client"
import { recipeToFormData } from "@recipes/recipeToFormData"

export function useRecipeForm(recipeId?: string) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const userId = user?._id
  const isAdmin = user?.role === "admin"
  const isEditMode = Boolean(recipeId)
  const [isLoading, setIsLoading] = useState(isEditMode)
  const [hadImage, setHadImage] = useState(false)

  const form = useForm<RecipeFormData>({
    resolver: zodResolver(recipeFormSchema),
    defaultValues: {
      title: "",
      description: "",
      image: null,
      category: "main_course",
      servings: 1,
      prepTime: 0,
      difficulty: "easy",
      ingredients: [createIngredient()],
      steps: [createStep(1)],
      tags: []
    }
  })

  useEffect(() => {
    if (!recipeId) return

    recipeService
      .getRecipe(recipeId)
      .then((recipe) => {
        if (recipe.userId !== userId && !isAdmin) {
          toast.error("Vous ne pouvez modifier que vos propres recettes")
          void navigate({
            to: "/recipes/$id",
            params: { id: recipeId },
            replace: true
          })
          return
        }
        const formData = recipeToFormData(recipe)
        setHadImage(Boolean(formData.image))
        form.reset(formData)
        setIsLoading(false)
      })
      .catch((err) => {
        toast.error(
          err instanceof Error ? err.message : "Erreur lors du chargement"
        )
        void navigate({ to: "/recipes", replace: true })
      })
  }, [recipeId, form, userId, isAdmin, navigate])

  const ingredients = useFieldArray({
    control: form.control,
    name: "ingredients"
  })

  const steps = useFieldArray({
    control: form.control,
    name: "steps"
  })

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      if (recipeId) {
        await recipeService.updateRecipe(
          recipeId,
          data,
          hadImage && !data.image
        )
        toast.success("Recette modifiée !")
        navigate({ to: "/recipes/$id", params: { id: recipeId } })
      } else {
        await recipeService.createRecipe(data)
        toast.success("Recette créée avec succès !")
        form.reset()
        navigate({ to: "/" })
      }
    } catch (error) {
      if (error instanceof NetworkError) {
        toast.error(error.message)
      } else if (error instanceof ApiError) {
        toast.error(error.message)
      } else {
        toast.error("Une erreur inattendue est survenue.")
      }
    }
  })

  return {
    form,
    ingredients,
    steps,
    onSubmit,
    isLoading,
    isEditMode,
    addIngredient: () => ingredients.append(createIngredient()),
    addStep: () => steps.append(createStep(steps.fields.length + 1))
  }
}
