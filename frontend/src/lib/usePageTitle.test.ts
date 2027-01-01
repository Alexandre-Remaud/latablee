import { describe, expect, it } from "vitest"
import { renderHook } from "@testing-library/react"
import { usePageTitle } from "./usePageTitle"

describe("usePageTitle", () => {
  it("keeps the title sent by the server until the page has its own", () => {
    document.title = "Tarte aux pommes — La tablée"
    const { rerender } = renderHook(({ title }) => usePageTitle(title), {
      initialProps: { title: undefined as string | undefined }
    })
    expect(document.title).toBe("Tarte aux pommes — La tablée")

    rerender({ title: "Quiche" })
    expect(document.title).toBe("Quiche — La tablée")
  })

  it("gives the default title back to the next page", () => {
    const { unmount } = renderHook(() => usePageTitle("Quiche"))
    unmount()
    expect(document.title).toBe("La tablée — Recettes maison, simplement")
  })
})
