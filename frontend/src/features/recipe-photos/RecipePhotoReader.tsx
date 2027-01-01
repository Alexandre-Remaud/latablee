import { useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"
import ConfirmDialog from "@/components/ConfirmDialog"
import { recipePhotosService } from "./api"
import type { PhotoRecipe } from "./contract"

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_PHOTOS = 4
const MAX_SIZE = 12 * 1024 * 1024

interface RecipePhotoReaderProps {
  /** Whether reading a photo would erase something already typed. */
  hasContent: boolean
  onRead: (recipe: PhotoRecipe) => void
}

function findProblem(files: File[]): string | null {
  if (files.length > MAX_PHOTOS) return `${MAX_PHOTOS} photos au maximum.`
  if (files.some(({ type }) => !ACCEPTED_TYPES.includes(type))) {
    return "Format non supporté. Utilisez JPEG, PNG ou WebP."
  }
  if (files.some(({ size }) => size > MAX_SIZE)) {
    return "Une photo dépasse 12 Mo."
  }
  return null
}

/** Shows nothing to the accounts that cannot use it. */
export default function RecipePhotoReader({
  hasContent,
  onRead
}: RecipePhotoReaderProps) {
  const [isAvailable, setIsAvailable] = useState(false)
  const [isReading, setIsReading] = useState(false)
  const [toConfirm, setToConfirm] = useState<File[] | null>(null)
  const [toCheck, setToCheck] = useState<string[] | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // The form works without it
    recipePhotosService.isAvailable().then(setIsAvailable, () => undefined)
  }, [])

  if (!isAvailable) return null

  async function read(files: File[]) {
    setToConfirm(null)
    setIsReading(true)
    try {
      const recipe = await recipePhotosService.read(files)
      onRead(recipe)
      setToCheck(recipe.toCheck)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "La photo n'a pas pu être lue."
      )
    } finally {
      setIsReading(false)
    }
  }

  function handleFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])]
    event.target.value = ""
    if (files.length === 0) return

    const problem = findProblem(files)
    if (problem) toast.error(problem)
    else if (hasContent) setToConfirm(files)
    else void read(files)
  }

  return (
    <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 mb-10">
      <h3 className="text-lg font-semibold text-gray-800">
        Remplir à partir d'une photo
      </h3>
      <p className="text-sm text-gray-500 mt-1">
        Photographiez la recette : l'IA remplit le formulaire, puis vous
        corrigez. Jusqu'à {MAX_PHOTOS} photos si elle tient sur plusieurs pages.
      </p>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={isReading}
        className="mt-4 px-4 py-2 text-sm font-medium text-warm-700 bg-warm-50 border border-warm-200 rounded-xl hover:bg-warm-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isReading ? "Lecture en cours..." : "Choisir des photos"}
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_TYPES.join(",")}
        onChange={handleFiles}
        className="hidden"
        aria-label="Photos de la recette"
      />

      <div role="status" className="text-sm text-gray-700">
        {isReading && (
          <p className="mt-4">
            Cela peut prendre une minute. Gardez cette page ouverte.
          </p>
        )}
        {!isReading && toCheck && (
          <div className="mt-4">
            <p className="font-medium">
              Le formulaire est rempli. Relisez-le avec la photo, puis
              enregistrez-le.
            </p>
            {toCheck.length > 0 && (
              <>
                <p className="mt-3">À vérifier en priorité :</p>
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  {toCheck.map((text, index) => (
                    <li key={index}>{text}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>

      {toConfirm && (
        <ConfirmDialog
          title="Remplacer le contenu ?"
          message="Ce que vous avez déjà écrit dans le formulaire sera remplacé par la recette de la photo."
          confirmLabel="Remplacer"
          onConfirm={() => void read(toConfirm)}
          onCancel={() => setToConfirm(null)}
        />
      )}
    </section>
  )
}
