import { useEffect, useState } from "react"

// Keeps the screen on while the component is mounted
export function useWakeLock() {
  const [isAvailable, setIsAvailable] = useState("wakeLock" in navigator)

  useEffect(() => {
    if (!("wakeLock" in navigator)) return
    let lock: WakeLockSentinel | null = null
    let unmounted = false

    async function acquire() {
      // The browser releases the lock whenever the page is hidden
      if (document.visibilityState !== "visible") return
      try {
        const sentinel = await navigator.wakeLock.request("screen")
        if (unmounted) {
          void sentinel.release()
          return
        }
        lock = sentinel
        setIsAvailable(true)
      } catch {
        setIsAvailable(false)
      }
    }

    void acquire()
    document.addEventListener("visibilitychange", acquire)
    return () => {
      unmounted = true
      document.removeEventListener("visibilitychange", acquire)
      void lock?.release()
    }
  }, [])

  return isAvailable
}
