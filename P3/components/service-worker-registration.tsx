"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Download, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function ServiceWorkerRegistration() {
  const [isInstallable, setIsInstallable] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showInstallPrompt, setShowInstallPrompt] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    // Register service worker silently
    if ("serviceWorker" in navigator) {
      const hostname = window.location.hostname
      const isPreview = hostname.includes("preview") || hostname.includes("vusercontent.net")

      if (!isPreview) {
        navigator.serviceWorker
          .register("/sw.js", {
            scope: "/",
            updateViaCache: "none",
          })
          .catch(() => {
            // Silent failure - no user notification needed
          })
      }
    }

    // Handle PWA install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setIsInstallable(true)
      setShowInstallPrompt(true)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice

      if (outcome === "accepted") {
        toast({
          title: "App Installed",
          description: "PZEM Power Monitor has been installed successfully!",
        })
      }

      setDeferredPrompt(null)
      setIsInstallable(false)
      setShowInstallPrompt(false)
    }
  }

  const handleDismiss = () => {
    setShowInstallPrompt(false)
    setDeferredPrompt(null)
    setIsInstallable(false)
  }

  // Only show install prompt if available and not dismissed
  if (!isInstallable || !showInstallPrompt) {
    return null
  }

  return (
    <Alert>
      <Download className="h-4 w-4" />
      <AlertDescription className="flex items-center justify-between">
        <span>Install app for better experience</span>
        <div className="flex items-center space-x-2">
          <Button size="sm" onClick={handleInstall}>
            Install
          </Button>
          <Button size="sm" variant="ghost" onClick={handleDismiss}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  )
}
