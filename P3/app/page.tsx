"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Bluetooth,
  BluetoothOff,
  Activity,
  Gauge,
  TrendingUp,
  Settings,
  AlertTriangle,
  Moon,
  Sun,
  Zap,
} from "lucide-react"
import { PowerDashboard } from "@/components/power-dashboard"
import { ControlPanel } from "@/components/control-panel"
import { DataHistory } from "@/components/data-history"
import { SettingsPanel } from "@/components/settings-panel"
import { ServiceWorkerRegistration } from "@/components/service-worker-registration"
import { useBluetooth } from "@/hooks/use-bluetooth"
import { usePowerData } from "@/hooks/use-power-data"
import { useServiceWorker } from "@/hooks/use-service-worker"
import { useEmailService } from "@/hooks/use-email-service"
import { useTheme } from "next-themes"

export default function PowerMonitorApp() {
  const { isConnected, isConnecting, deviceName, connect, disconnect, sendCommand, connectionError, setDataHandler } =
    useBluetooth()

  const {
    currentData,
    historicalData,
    peakData,
    alerts,
    isRealTimeMode,
    isDataLogging,
    costData,
    dailyUsageHistory,
    parseDataMessage,
  } = usePowerData()

  const { checkScheduledSend } = useEmailService()

  // Connect data handler
  useEffect(() => {
    if (isConnected) {
      setDataHandler(parseDataMessage)
    }
  }, [isConnected, setDataHandler, parseDataMessage])

  // Check for scheduled email sends every minute
  useEffect(() => {
    const interval = setInterval(() => {
      checkScheduledSend(dailyUsageHistory, costData, currentData)
    }, 60000) // Check every minute

    return () => clearInterval(interval)
  }, [checkScheduledSend, dailyUsageHistory, costData, currentData])

  const { isOnline, updateAvailable } = useServiceWorker()

  const [activeTab, setActiveTab] = useState("dashboard")

  const { theme, setTheme } = useTheme()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-sm dark:bg-slate-900/80 supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-slate-900/60">
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-blue-600 dark:bg-blue-500">
                <Zap className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 truncate">
                  Power Monitor
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 hidden sm:block">
                  PZEM-004T Professional
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-3">
              {/* Dark Mode Toggle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="h-8 w-8 sm:h-9 sm:w-9 p-0"
              >
                <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
              </Button>

              {/* Connection Status */}
              <div className="flex items-center space-x-1 sm:space-x-2">
                {isConnected ? (
                  <>
                    <Bluetooth className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600 dark:text-blue-400" />
                    <Badge
                      variant="default"
                      className="bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-100 text-xs px-1.5 py-0.5 sm:px-2 sm:py-1"
                    >
                      <span className="hidden sm:inline">{deviceName || "Connected"}</span>
                      <span className="sm:hidden">●</span>
                    </Badge>
                  </>
                ) : (
                  <>
                    <BluetoothOff className="h-3 w-3 sm:h-4 sm:w-4 text-slate-400" />
                    <Badge variant="secondary" className="text-xs px-1.5 py-0.5 sm:px-2 sm:py-1">
                      <span className="hidden sm:inline">Disconnected</span>
                      <span className="sm:hidden">○</span>
                    </Badge>
                  </>
                )}
              </div>

              {/* Connect/Disconnect Button */}
              <Button
                onClick={isConnected ? disconnect : connect}
                disabled={isConnecting}
                size="sm"
                variant={isConnected ? "outline" : "default"}
                className="text-xs sm:text-sm px-2 sm:px-3"
              >
                {isConnecting ? (
                  <>
                    <div className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    <span className="hidden sm:inline">Connecting...</span>
                    <span className="sm:hidden">...</span>
                  </>
                ) : isConnected ? (
                  <>
                    <span className="hidden sm:inline">Disconnect</span>
                    <span className="sm:hidden">DC</span>
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">Connect</span>
                    <span className="sm:hidden">Connect</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Service Worker Status */}
      <div className="container mx-auto px-3 sm:px-4 pt-4">
        <ServiceWorkerRegistration />
      </div>

      {/* Connection Error Alert */}
      {connectionError && (
        <div className="container mx-auto px-4 pt-4">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{connectionError}</AlertDescription>
          </Alert>
        </div>
      )}

      {/* Main Content */}
      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 max-w-7xl">
        {!isConnected ? (
          /* Connection Screen */
          <div className="flex min-h-[60vh] items-center justify-center">
            <Card className="w-full max-w-md">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
                  <Bluetooth className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                </div>
                <CardTitle>Connect to Power Monitor</CardTitle>
                <CardDescription>
                  Connect to your PZEM-004T device via Bluetooth to start monitoring power consumption
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button onClick={connect} disabled={isConnecting} className="w-full" size="lg">
                  {isConnecting ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Bluetooth className="mr-2 h-4 w-4" />
                      Connect Device
                    </>
                  )}
                </Button>

                <div className="text-center text-sm text-slate-600 dark:text-slate-400">
                  <p>Make sure your device is powered on and in pairing mode</p>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Main App Interface */
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 h-auto p-1">
              <TabsTrigger
                value="dashboard"
                className="flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-2 py-2 sm:py-1.5 text-xs sm:text-sm"
              >
                <Activity className="h-4 w-4" />
                <span>Dashboard</span>
              </TabsTrigger>
              <TabsTrigger
                value="control"
                className="flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-2 py-2 sm:py-1.5 text-xs sm:text-sm"
              >
                <Settings className="h-4 w-4" />
                <span>Control</span>
              </TabsTrigger>
              <TabsTrigger
                value="history"
                className="flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-2 py-2 sm:py-1.5 text-xs sm:text-sm"
              >
                <TrendingUp className="h-4 w-4" />
                <span>History</span>
              </TabsTrigger>
              <TabsTrigger
                value="settings"
                className="flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-2 py-2 sm:py-1.5 text-xs sm:text-sm"
              >
                <Gauge className="h-4 w-4" />
                <span>Settings</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard" className="space-y-6">
              <PowerDashboard
                currentData={currentData}
                peakData={peakData}
                alerts={alerts}
                isRealTimeMode={isRealTimeMode}
                isDataLogging={isDataLogging}
                costData={costData}
                dailyUsageHistory={dailyUsageHistory}
              />
            </TabsContent>

            <TabsContent value="control" className="space-y-6">
              <ControlPanel sendCommand={sendCommand} isConnected={isConnected} currentData={currentData} />
            </TabsContent>

            <TabsContent value="history" className="space-y-6">
              <DataHistory historicalData={historicalData} sendCommand={sendCommand} />
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <SettingsPanel sendCommand={sendCommand} isConnected={isConnected} />
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  )
}
