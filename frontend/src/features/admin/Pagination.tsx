import { PAGE_SIZE } from "./usePage"

type Props = {
  page: number
  total: number
  onChange: (page: number) => void
}

const BUTTON_CLASS =
  "px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:border-warm-300 hover:text-warm-600 transition-colors disabled:opacity-50 disabled:pointer-events-none"

export default function Pagination({ page, total, onChange }: Props) {
  const pagesCount = Math.ceil(total / PAGE_SIZE)
  if (pagesCount <= 1) return null

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-4 mt-6"
    >
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 0}
        className={BUTTON_CLASS}
      >
        Précédent
      </button>
      <span className="text-sm text-gray-500">
        Page {page + 1} sur {pagesCount}
      </span>
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= pagesCount - 1}
        className={BUTTON_CLASS}
      >
        Suivant
      </button>
    </nav>
  )
}
