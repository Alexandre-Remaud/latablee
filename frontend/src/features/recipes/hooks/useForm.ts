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
import { toDraft } from "@recipes/mapper"
import { ApiError, NetworkError } from "@/lib/api-client"
import { photoToFormData } from "@/features/recipe-photos/photoToFormData"
import type { PhotoRecipe } from "@/features/recipe-photos/contract"
import { useStepIngredients } from "@recipes/hooks/useStepIngredients"
import { recipeToFormData } from "@recipes/recipeToFormData"

export function useRecipeForm(recipeId?: string) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const userId = user?._id
  const isAdmin = user?.role === "admin"
  const isEditMode = Boolean(recipeId)
  const [isLoading, setIsLoading] = useState(isEditMode)
  const [hadImage, setHadImage] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  // True too for a new recipe: nothing is public yet
  const [isDraft, setIsDraft] = useState(!isEditMode)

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
        setIsDraft(recipe.isDraft ?? false)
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

  const { setStepIngredients, unlinkIngredient } = useStepIngredients(form)

  function removeIngredient(index: number) {
    unlinkIngredient(form.getValues(`ingredients.${index}.id`))
    ingredients.remove(index)
  }

  function removeStep(index: number) {
    // Its quantities leave the totals
    setStepIngredients(index, [])
    steps.remove(index)
  }

  async function save(data: RecipeFormData, asDraft: boolean) {
    setIsSaving(true)
    try {
      if (recipeId) {
        await recipeService.updateRecipe(
          recipeId,
          data,
          hadImage && !data.image,
          asDraft
        )
        toast.success(
          asDraft
            ? "Brouillon enregistré"
            : isDraft
              ? "Recette publiée !"
              : "Recette modifiée !"
        )
        navigate({ to: "/recipes/$id", params: { id: recipeId } })
      } else if (asDraft) {
        const { _id: id } = await recipeService.createRecipe(data, true)
        toast.success("Brouillon enregistré")
        navigate({ to: "/recipes/$id", params: { id } })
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
    } finally {
      setIsSaving(false)
    }
  }

  const publish = form.handleSubmit((data) => save(data, false))

  // The title is enough for a draft
  async function saveDraft() {
    form.clearErrors()
    if (await form.trigger("title", { shouldFocus: true })) {
      await save(toDraft(form.getValues()), true)
    }
  }

  function fillFromPhoto(recipe: PhotoRecipe) {
    form.reset(photoToFormData(recipe, form.getValues("image")), {
      // Still to be saved
      keepDefaultValues: true
    })
  }

  return {
    form,
    ingredients,
    steps,
    publish,
    saveDraft,
    isSaving,
    isDraft,
    isLoading,
    isEditMode,
    addIngredient: () => ingredients.append(createIngredient()),
    addStep: () => steps.append(createStep(steps.fields.length + 1)),
    removeIngredient,
    removeStep,
    setStepIngredients,
    fillFromPhoto
  }
}
