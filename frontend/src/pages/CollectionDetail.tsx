import { useState } from "react"
import { useNavigate, useParams } from "@tanstack/react-router"
import toast from "react-hot-toast"
import ConfirmDialog from "@/components/ConfirmDialog"
import Modal from "@/components/Modal"
import { useAuth } from "@/features/auth/hooks"
import { collectionsApi } from "@/features/collections/api"
import CollectionRecipes from "@/features/collections/components/CollectionRecipes"
import EditCollectionModal from "@/features/collections/components/EditCollectionModal"
import { useCollection } from "@/features/collections/hooks"
import { uploadService } from "@/features/upload/api"
import type { Recipe } from "@recipes/contract"
import RecipeAuthor from "@recipes/RecipeAuthor"
import RecipePicker from "@recipes/RecipePicker"
import { usePageTitle } from "@/lib/usePageTitle"

const ACTION_CLASS =
  "px-4 py-2 text-sm font-medium text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"

export default function CollectionDetail() {
  const { collectionId } = useParams({ from: "/collections/$collectionId" })
  const {
    collection,
    loading,
    error,
    addRecipe,
    removeRecipe,
    moveRecipe,
    updateCollection
  } = useCollection(collectionId)
  const [dialog, setDialog] = useState<"add" | "edit" | "delete" | null>(null)
  const navigate = useNavigate()
  const { user } = useAuth()
  usePageTitle(collection?.name)

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12 text-gray-400 text-sm">
        Chargement...
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12 text-red-500 text-sm">
        {error}
      </div>
    )
  }

  if (!collection) return null

  const closeDialog = () => setDialog(null)
  const isOwner = user?._id === collection.userId

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast.success("Lien copié !")
    } catch {
      toast.error("Impossible de copier le lien")
    }
  }

  async function handleTogglePublic() {
    try {
      await updateCollection({ isPublic: !collection!.isPublic })
      toast.success(
        collection!.isPublic
          ? "Collection rendue privée"
          : "Collection rendue publique"
      )
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur")
    }
  }

  async function handleAdd(recipe: Recipe) {
    try {
      await addRecipe(recipe._id)
      toast.success(`${recipe.title} ajoutée à la collection`)
      setDialog(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur")
    }
  }

  async function handleMove(from: number, to: number) {
    try {
      await moveRecipe(from, to)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur")
    }
  }

  async function handleEdit(data: { name: string; description: string }) {
    try {
      await updateCollection(data)
      toast.success("Collection modifiée")
      setDialog(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur")
    }
  }

  async function handleDelete() {
    try {
      await collectionsApi.remove(collectionId)
      toast.success("Collection supprimée")
      await navigate({ to: "/collections/mine" })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur")
    }
  }

  async function handleRemoveRecipe(recipeId: string) {
    try {
      await removeRecipe(recipeId)
      toast.success("Recette retirée de la collection")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur")
    }
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const { originalUrl } = await uploadService.uploadImage(file)
      await updateCollection({ coverImage: originalUrl })
      toast.success("Image de couverture mise à jour")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur upload")
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Cover image */}
      <div className="aspect-[3/1] rounded-2xl overflow-hidden mb-6 bg-warm-50 relative group">
        {collection.coverImage || collection.recipes[0]?.imageUrl ? (
          <img
            src={collection.coverImage ?? collection.recipes[0]?.imageUrl}
            alt={collection.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-warm-200">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M19 11H5m14 0a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2m14 0V9a2 2 0 0 0-2-2M5 11V9a2 2 0 0 1 2-2m0 0V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2M7 7h10" />
            </svg>
          </div>
        )}
        {isOwner && (
          <label className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 transition-all cursor-pointer">
            <span className="text-[#fff] text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              Changer l'image
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={handleCoverUpload}
            />
          </label>
        )}
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl text-gray-800">
            {collection.name}
          </h1>
          {collection.description && (
            <p className="text-gray-600 mt-1">{collection.description}</p>
          )}
          {!isOwner && <RecipeAuthor userId={collection.userId} />}
          <p className="text-sm text-gray-500 mt-1">
            {collection.recipes.length} recette
            {collection.recipes.length !== 1 ? "s" : ""}
            {collection.isPublic ? ", publique" : ", privée"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isOwner && (
            <button
              type="button"
              onClick={() => setDialog("add")}
              className="px-4 py-2 text-sm font-medium text-white bg-warm-600 rounded-xl hover:bg-warm-700 transition-colors"
            >
              Ajouter une recette
            </button>
          )}
          {collection.isPublic && (
            <button
              type="button"
              onClick={handleShare}
              className={ACTION_CLASS}
            >
              Partager
            </button>
          )}
          {isOwner && (
            <>
              <button
                type="button"
                onClick={handleTogglePublic}
                className={ACTION_CLASS}
              >
                {collection.isPublic ? "Rendre privée" : "Rendre publique"}
              </button>
              <button
                type="button"
                onClick={() => setDialog("edit")}
                className={ACTION_CLASS}
              >
                Modifier
              </button>
              <button
                type="button"
                onClick={() => setDialog("delete")}
                className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
              >
                Supprimer
              </button>
            </>
          )}
        </div>
      </div>

      {collection.recipes.length === 0 ? (
        <p className="text-center py-16 text-gray-500">
          Aucune recette dans cette collection.
        </p>
      ) : (
        <CollectionRecipes
          recipes={collection.recipes}
          isOwner={isOwner}
          onMove={handleMove}
          onRemove={handleRemoveRecipe}
        />
      )}

      {dialog === "add" && (
        <Modal title="Ajouter une recette" onClose={closeDialog}>
          <RecipePicker
            excludedIds={collection.recipes.map(({ _id }) => _id)}
            onSelect={handleAdd}
          />
        </Modal>
      )}
      {dialog === "edit" && (
        <EditCollectionModal
          name={collection.name}
          description={collection.description}
          onSave={handleEdit}
          onClose={closeDialog}
        />
      )}
      {dialog === "delete" && (
        <ConfirmDialog
          title="Supprimer la collection"
          message="Les recettes qu'elle contient ne sont pas supprimées."
          onConfirm={handleDelete}
          onCancel={closeDialog}
        />
      )}
    </div>
  )
}
