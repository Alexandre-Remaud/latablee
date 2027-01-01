import { useEffect } from "react"

const DEFAULT_TITLE = "La tablée — Recettes maison, simplement"

/** Title of the browser tab. Without one, as when the page loads, the title stays as it is. */
export function usePageTitle(title?: string) {
  useEffect(() => {
    if (!title) return
    document.title = `${title} — La tablée`
    return () => {
      document.title = DEFAULT_TITLE
    }
  }, [title])
}
