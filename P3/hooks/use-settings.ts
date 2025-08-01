"use client"

import { useState, useEffect, useCallback } from "react"

interface AppSettings {
  notifications: boolean
  darkMode: boolean
  autoReconnect: boolean
  dataRetention: number[]
  updateInterval: number[]
  deviceName: string
  alertThresholds: {
    highVoltage: number
    highCurrent: number
    highPower: number
    lowPowerFactor: number
  }
  savedAt?: string
}

const DEFAULT_SETTINGS: AppSettings = {
  notifications: true,
  darkMode: false,
  autoReconnect: true,
  dataRetention: [7],
  updateInterval: [2],
  deviceName: "PowerMonitor_01",
  alertThresholds: {
    highVoltage: 250,
    highCurrent: 20,
    highPower: 3000,
    lowPowerFactor: 0.7,
  },
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem("pzem-app-settings")
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings)
        setSettings({ ...DEFAULT_SETTINGS, ...parsed })
      }
    } catch (error) {
      console.error("Failed to load settings:", error)
    } finally {
      setIsLoaded(true)
    }
  }, [])

  // Save settings to localStorage
  const saveSettings = useCallback(
    (newSettings: Partial<AppSettings>) => {
      const updatedSettings = {
        ...settings,
        ...newSettings,
        savedAt: new Date().toISOString(),
      }

      setSettings(updatedSettings)

      try {
        localStorage.setItem("pzem-app-settings", JSON.stringify(updatedSettings))
      } catch (error) {
        console.error("Failed to save settings:", error)
      }
    },
    [settings],
  )

  // Update individual setting
  const updateSetting = useCallback(
    <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
      saveSettings({ [key]: value })
    },
    [saveSettings],
  )

  // Reset to defaults
  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
    try {
      localStorage.removeItem("pzem-app-settings")
    } catch (error) {
      console.error("Failed to reset settings:", error)
    }
  }, [])

  // Export settings as JSON
  const exportSettings = useCallback(() => {
    const dataStr = JSON.stringify(settings, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `pzem-settings-${new Date().toISOString().split("T")[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }, [settings])

  // Import settings from JSON
  const importSettings = useCallback(
    (file: File) => {
      return new Promise<void>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const imported = JSON.parse(e.target?.result as string)
            const validatedSettings = { ...DEFAULT_SETTINGS, ...imported }
            saveSettings(validatedSettings)
            resolve()
          } catch (error) {
            reject(new Error("Invalid settings file"))
          }
        }
        reader.onerror = () => reject(new Error("Failed to read file"))
        reader.readAsText(file)
      })
    },
    [saveSettings],
  )

  return {
    settings,
    isLoaded,
    saveSettings,
    updateSetting,
    resetSettings,
    exportSettings,
    importSettings,
  }
}
