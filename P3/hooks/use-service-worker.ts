"use client"

import { useEffect, useState } from "react"

interface ServiceWorkerState {
  isSupported: boolean
  isRegistered: boolean
  isOnline: boolean
  updateAvailable: boolean
  registration: ServiceWorkerRegistration | null
  error: string | null
}

export function useServiceWorker() {
  const [state, setState] = useState<ServiceWorkerState>({
    isSupported: false,
    isRegistered: false,
    isOnline: true,
    updateAvailable: false,
    registration: null,
    error: null,
  })

  useEffect(() => {
    // Check if service worker is supported
    const isSupported = "serviceWorker" in navigator
    setState((prev) => ({ ...prev, isSupported }))

    if (!isSupported) return

    // Register service worker with better error handling
    const registerSW = async () => {
      try {
        // Try to register the service worker
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        })

        setState((prev) => ({ ...prev, isRegistered: true, registration, error: null }))

        // Check for updates
        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing
          if (newWorker) {
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                setState((prev) => ({ ...prev, updateAvailable: true }))
              }
            })
          }
        })

        console.log("Service Worker registered successfully")
      } catch (error) {
        console.error("Service Worker registration failed:", error)

        // Set error state but don't show intrusive messages in preview environments
        setState((prev) => ({
          ...prev,
          error: error instanceof Error ? error.message : "Registration failed",
          isRegistered: false,
        }))
      }
    }

    // Delay registration slightly to avoid race conditions
    const timeoutId = setTimeout(registerSW, 100)

    // Handle online/offline
    const handleOnline = () => setState((prev) => ({ ...prev, isOnline: true }))
    const handleOffline = () => setState((prev) => ({ ...prev, isOnline: false }))

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    // Set initial online status
    setState((prev) => ({ ...prev, isOnline: navigator.onLine }))

    return () => {
      clearTimeout(timeoutId)
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  const updateServiceWorker = () => {
    if (state.registration && state.registration.waiting) {
      state.registration.waiting.postMessage({ type: "SKIP_WAITING" })
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        window.location.reload()
      })
    }
  }

  const cachePowerData = (data: any) => {
    if (state.registration && state.registration.active) {
      state.registration.active.postMessage({
        type: "CACHE_POWER_DATA",
        data,
      })
    }
  }

  const requestBackgroundSync = (tag: string) => {
    if ("serviceWorker" in navigator && "sync" in window.ServiceWorkerRegistration.prototype) {
      navigator.serviceWorker.ready
        .then((registration) => {
          return (registration as any).sync.register(tag)
        })
        .catch((error) => {
          console.error("Background sync registration failed:", error)
        })
    }
  }

  return {
    ...state,
    updateServiceWorker,
    cachePowerData,
    requestBackgroundSync,
  }
}
