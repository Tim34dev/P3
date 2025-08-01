"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Settings, Bell, Smartphone, Palette, Database, Info, Mail, Download, Upload } from "lucide-react"
import { EmailSettings } from "@/components/email-settings"
import { useSettings } from "@/hooks/use-settings"
import { useToast } from "@/hooks/use-toast"

interface SettingsPanelProps {
  sendCommand: (command: string) => void
  isConnected: boolean
}

export function SettingsPanel({ sendCommand, isConnected }: SettingsPanelProps) {
  const { settings, isLoaded, updateSetting, resetSettings, exportSettings, importSettings } = useSettings()
  const { toast } = useToast()
  const [importFile, setImportFile] = useState<File | null>(null)

  const handleFactoryReset = () => {
    if (window.confirm("Are you sure you want to reset all settings to factory defaults?")) {
      resetSettings()
      toast({
        title: "Factory Reset Complete",
        description: "All settings have been reset to defaults",
      })
    }
  }

  const handleExportSettings = () => {
    exportSettings()
    toast({
      title: "Settings Exported",
      description: "Your settings have been downloaded as a JSON file",
    })
  }

  const handleImportSettings = async () => {
    if (!importFile) return

    try {
      await importSettings(importFile)
      toast({
        title: "Settings Imported",
        description: "Your settings have been imported successfully",
      })
      setImportFile(null)
    } catch (error) {
      toast({
        title: "Import Failed",
        description: error instanceof Error ? error.message : "Failed to import settings",
        variant: "destructive",
      })
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type === "application/json") {
      setImportFile(file)
    } else {
      toast({
        title: "Invalid File",
        description: "Please select a valid JSON settings file",
        variant: "destructive",
      })
    }
  }

  // Show loading state until settings are loaded
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="device" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="device" className="flex items-center space-x-2">
            <Settings className="h-4 w-4" />
            <span>Device</span>
          </TabsTrigger>
          <TabsTrigger value="app" className="flex items-center space-x-2">
            <Smartphone className="h-4 w-4" />
            <span>App</span>
          </TabsTrigger>
          <TabsTrigger value="email" className="flex items-center space-x-2">
            <Mail className="h-4 w-4" />
            <span>Email</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="device" className="space-y-6">
          {/* Device Settings */}
          <Card className="dark:bg-slate-800/50 dark:border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-slate-900 dark:text-slate-100">
                <Settings className="h-5 w-5" />
                <span>Device Settings</span>
              </CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-400">
                Configure your PZEM-004T power monitor device
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="device-name" className="text-slate-700 dark:text-slate-300">
                  Device Name
                </Label>
                <Input
                  id="device-name"
                  value={settings.deviceName}
                  onChange={(e) => updateSetting("deviceName", e.target.value)}
                  placeholder="Enter device name"
                  className="dark:border-slate-600 dark:bg-slate-700 dark:placeholder-slate-400"
                />
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  This name will be used to identify your device
                </p>
              </div>

              <Separator className="dark:bg-slate-700" />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-slate-700 dark:text-slate-300">Auto Reconnect</Label>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Automatically reconnect when connection is lost
                    </p>
                  </div>
                  <Switch
                    checked={settings.autoReconnect}
                    onCheckedChange={(value) => updateSetting("autoReconnect", value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-700 dark:text-slate-300">
                    Update Interval: {settings.updateInterval[0]} seconds
                  </Label>
                  <Slider
                    value={settings.updateInterval}
                    onValueChange={(value) => updateSetting("updateInterval", value)}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    How often to request data from the device
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Alert Thresholds */}
          <Card className="dark:bg-slate-800/50 dark:border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-slate-900 dark:text-slate-100">
                <Bell className="h-5 w-5" />
                <span>Alert Thresholds</span>
              </CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-400">
                Configure when to receive alerts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-slate-700 dark:text-slate-300">High Voltage Alert (V)</Label>
                  <Input
                    type="number"
                    value={settings.alertThresholds.highVoltage}
                    onChange={(e) =>
                      updateSetting("alertThresholds", {
                        ...settings.alertThresholds,
                        highVoltage: Number(e.target.value),
                      })
                    }
                    placeholder="250"
                    className="dark:border-slate-600 dark:bg-slate-700 dark:placeholder-slate-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700 dark:text-slate-300">High Current Alert (A)</Label>
                  <Input
                    type="number"
                    value={settings.alertThresholds.highCurrent}
                    onChange={(e) =>
                      updateSetting("alertThresholds", {
                        ...settings.alertThresholds,
                        highCurrent: Number(e.target.value),
                      })
                    }
                    placeholder="20"
                    className="dark:border-slate-600 dark:bg-slate-700 dark:placeholder-slate-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700 dark:text-slate-300">High Power Alert (W)</Label>
                  <Input
                    type="number"
                    value={settings.alertThresholds.highPower}
                    onChange={(e) =>
                      updateSetting("alertThresholds", {
                        ...settings.alertThresholds,
                        highPower: Number(e.target.value),
                      })
                    }
                    placeholder="3000"
                    className="dark:border-slate-600 dark:bg-slate-700 dark:placeholder-slate-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700 dark:text-slate-300">Low Power Factor Alert</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={settings.alertThresholds.lowPowerFactor}
                    onChange={(e) =>
                      updateSetting("alertThresholds", {
                        ...settings.alertThresholds,
                        lowPowerFactor: Number(e.target.value),
                      })
                    }
                    placeholder="0.7"
                    className="dark:border-slate-600 dark:bg-slate-700 dark:placeholder-slate-400"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="app" className="space-y-6">
          {/* App Settings */}
          <Card className="dark:bg-slate-800/50 dark:border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-slate-900 dark:text-slate-100">
                <Smartphone className="h-5 w-5" />
                <span>App Settings</span>
              </CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-400">
                Customize your app experience
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="flex items-center space-x-2 text-slate-700 dark:text-slate-300">
                    <Bell className="h-4 w-4" />
                    <span>Push Notifications</span>
                  </Label>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Receive alerts for threshold violations</p>
                </div>
                <Switch
                  checked={settings.notifications}
                  onCheckedChange={(value) => updateSetting("notifications", value)}
                />
              </div>

              <Separator className="dark:bg-slate-700" />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="flex items-center space-x-2 text-slate-700 dark:text-slate-300">
                    <Palette className="h-4 w-4" />
                    <span>Dark Mode</span>
                  </Label>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Use dark theme for better visibility</p>
                </div>
                <Switch checked={settings.darkMode} onCheckedChange={(value) => updateSetting("darkMode", value)} />
              </div>

              <Separator className="dark:bg-slate-700" />

              <div className="space-y-2">
                <Label className="flex items-center space-x-2 text-slate-700 dark:text-slate-300">
                  <Database className="h-4 w-4" />
                  <span>Data Retention: {settings.dataRetention[0]} days</span>
                </Label>
                <Slider
                  value={settings.dataRetention}
                  onValueChange={(value) => updateSetting("dataRetention", value)}
                  max={30}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <p className="text-sm text-slate-600 dark:text-slate-400">How long to keep historical data locally</p>
              </div>
            </CardContent>
          </Card>

          {/* System Information */}
          <Card className="dark:bg-slate-800/50 dark:border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-slate-900 dark:text-slate-100">
                <Info className="h-5 w-5" />
                <span>System Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">App Version</p>
                  <p className="text-sm text-slate-900 dark:text-slate-100">1.0.0</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Connection Status</p>
                  <Badge
                    variant={isConnected ? "default" : "secondary"}
                    className={
                      isConnected ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-100" : ""
                    }
                  >
                    {isConnected ? "Connected" : "Disconnected"}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Browser Support</p>
                  <Badge
                    variant={navigator.bluetooth ? "default" : "destructive"}
                    className={
                      navigator.bluetooth ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-100" : ""
                    }
                  >
                    {navigator.bluetooth ? "Web Bluetooth Supported" : "Web Bluetooth Not Supported"}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Settings Status</p>
                  <Badge variant="default" className="bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-100">
                    {settings.savedAt ? "Saved" : "Default"}
                  </Badge>
                </div>
              </div>
              {settings.savedAt && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Last saved: {new Date(settings.savedAt).toLocaleString()}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Settings Management */}
          <Card className="dark:bg-slate-800/50 dark:border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-900 dark:text-slate-100">Settings Management</CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-400">
                Backup, restore, or reset your settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
                <Button
                  onClick={handleExportSettings}
                  variant="outline"
                  className="dark:border-slate-600 dark:hover:bg-slate-700 bg-transparent"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export Settings
                </Button>

                <div className="space-y-2">
                  <Input
                    type="file"
                    accept=".json"
                    onChange={handleFileChange}
                    className="dark:border-slate-600 dark:bg-slate-700"
                  />
                  <Button
                    onClick={handleImportSettings}
                    disabled={!importFile}
                    variant="outline"
                    className="w-full dark:border-slate-600 dark:hover:bg-slate-700 bg-transparent"
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Import Settings
                  </Button>
                </div>
              </div>

              <Separator className="dark:bg-slate-700" />

              <Button variant="destructive" onClick={handleFactoryReset} className="w-full">
                Factory Reset
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email" className="space-y-6">
          <EmailSettings />
        </TabsContent>
      </Tabs>
    </div>
  )
}
