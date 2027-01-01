import { useState } from "react"
import toast from "react-hot-toast"
import type { RecipeSheet } from "./recipeSheet"

const BUTTON_CLASS =
  "inline-flex items-center text-gray-400 hover:text-warm-600 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-wait"

const ICON_PROPS = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
} as const

async function downloadPdf(sheet: RecipeSheet) {
  // jsPDF is heavy: only load it for readers who export
  const [{ buildRecipePdf, getPdfFileName }, { loadPdfImage }] =
    await Promise.all([import("./recipePdf"), import("./loadPdfImage")])
  const image = sheet.imageUrl
    ? await loadPdfImage(sheet.imageUrl).catch(() => undefined)
    : undefined

  buildRecipePdf(sheet, image).save(getPdfFileName(sheet.title))
  return { missingImage: Boolean(sheet.imageUrl) && !image }
}

export default function PrintButtons({ sheet }: { sheet: RecipeSheet }) {
  const [exporting, setExporting] = useState(false)

  async function handleExport() {
    setExporting(true)
    try {
      const { missingImage } = await downloadPdf(sheet)
      toast.success(
        missingImage
          ? "PDF téléchargé, sans la photo qui n'a pas pu être chargée"
          : "PDF téléchargé"
      )
    } catch {
      toast.error("Impossible de générer le PDF")
    } finally {
      setExporting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => window.print()}
        className={BUTTON_CLASS}
        aria-label="Imprimer la recette"
        title="Imprimer"
      >
        <svg {...ICON_PROPS}>
          <path d="M6 9V2h12v7" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <path d="M6 14h12v8H6z" />
        </svg>
        Imprimer
      </button>
      <button
        type="button"
        onClick={handleExport}
        disabled={exporting}
        className={BUTTON_CLASS}
        aria-label="Télécharger la recette en PDF"
        title="Télécharger en PDF"
      >
        <svg {...ICON_PROPS}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M12 18v-6" />
          <path d="m9 15 3 3 3-3" />
        </svg>
        PDF
      </button>
    </>
  )
}
