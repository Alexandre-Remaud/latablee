import { act, renderHook, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { PAGE_SIZE, usePage } from "./usePage"

describe("usePage", () => {
  it("should go back to the first page when the filters change", async () => {
    const first = vi.fn().mockResolvedValue({ data: ["a"], total: 50 })
    const second = vi.fn().mockResolvedValue({ data: ["b"], total: 1 })
    const { result, rerender } = renderHook(({ load }) => usePage(load), {
      initialProps: { load: first }
    })
    await waitFor(() => expect(result.current.items).toEqual(["a"]))
    act(() => result.current.setPage(1))
    await waitFor(() =>
      expect(first).toHaveBeenLastCalledWith(PAGE_SIZE, PAGE_SIZE)
    )

    rerender({ load: second })

    await waitFor(() => expect(result.current.items).toEqual(["b"]))
    expect(second).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledWith(0, PAGE_SIZE)
  })

  it("should leave a page that became empty", async () => {
    let total = PAGE_SIZE + 1
    const load = vi.fn(async (skip: number) => ({
      data: skip < total ? [skip] : [],
      total
    }))
    const { result } = renderHook(() => usePage(load))
    await waitFor(() => expect(result.current.items).toEqual([0]))
    act(() => result.current.setPage(1))
    await waitFor(() => expect(result.current.items).toEqual([PAGE_SIZE]))

    total = PAGE_SIZE
    act(() => result.current.refresh())

    await waitFor(() => expect(result.current.page).toBe(0))
    await waitFor(() => expect(result.current.items).toEqual([0]))
  })
})
