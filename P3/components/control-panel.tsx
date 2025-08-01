"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Play, Square, RotateCcw, Radio, Settings, Zap, Activity, Power, Gauge, TestTube } from "lucide-react"
import type { PowerData } from "@/types/power-data"
import { useToast } from "@/hooks/use-toast"

interface ControlPanelProps {
  sendCommand: (command: string) => void
  isConnected: boolean
  currentData: PowerData | null
}

export function ControlPanel({ sendCommand, isConnected, currentData }: ControlPanelProps) {
  const [customCommand, setCustomCommand] = useState("")
  const [thresholdType, setThresholdType] = useState("V")
  const [thresholdValue, setThresholdValue] = useState("")
  const { toast } = useToast()

  const handleCommand = (command: string) => {
    if (!isConnected) {
      toast({
        title: "Not Connected",
        description: "Please connect to the device first",
        variant: "destructive",
      })
      return
    }

    sendCommand(command)
    toast({
      title: "Command Sent",
      description: `Command "${command}" sent to device`,
    })
  }

  const handleCustomCommand = () => {
    if (!customCommand.trim()) return
    handleCommand(customCommand.trim())
    setCustomCommand("")
  }

  const handleThresholdSet = () => {
    if (!thresholdValue || isNaN(Number.parseFloat(thresholdValue))) {
      toast({
        title: "Invalid Value",
        description: "Please enter a valid numeric threshold value",
        variant: "destructive",
      })
      return
    }

    const command = `THRESHOLD ${thresholdType} ${thresholdValue}`
    handleCommand(command)
    setThresholdValue("")
  }

  const thresholdOptions = [
    { value: "V", label: "Voltage (V)", icon: Zap },
    { value: "I", label: "Current (A)", icon: Activity },
    { value: "P", label: "Power (W)", icon: Power },
    { value: "F", label: "Frequency (Hz)", icon: Gauge },
    { value: "PF", label: "Power Factor", icon: Settings },
  ]

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <Card className="dark:bg-slate-800/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-slate-900 dark:text-slate-100">
            <Settings className="h-5 w-5" />
            <span>Quick Actions</span>
          </CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">
            Common device control commands
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2 sm:gap-3 grid-cols-2 lg:grid-cols-4">
            <Button
              onClick={() => handleCommand("START")}
              disabled={!isConnected}
              className="flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-2 h-auto py-3 sm:py-2 text-xs sm:text-sm"
            >
              <Play className="h-4 w-4" />
              <span>Start Logging</span>
            </Button>

            <Button
              onClick={() => handleCommand("STOP")}
              disabled={!isConnected}
              variant="outline"
              className="flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-2 h-auto py-3 sm:py-2 text-xs sm:text-sm dark:border-slate-600 dark:hover:bg-slate-700"
            >
              <Square className="h-4 w-4" />
              <span>Stop Logging</span>
            </Button>

            <Button
              onClick={() => handleCommand("REALTIME")}
              disabled={!isConnected}
              variant="outline"
              className="flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-2 h-auto py-3 sm:py-2 text-xs sm:text-sm dark:border-slate-600 dark:hover:bg-slate-700"
            >
              <Radio className="h-4 w-4" />
              <span>Toggle Real-time</span>
            </Button>

            <Button
              onClick={() => handleCommand("RESET")}
              disabled={!isConnected}
              variant="destructive"
              className="flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-2 h-auto py-3 sm:py-2 text-xs sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Energy</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Requests */}
      <Card className="dark:bg-slate-800/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="text-slate-900 dark:text-slate-100">Data Requests</CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">
            Request specific data from the device
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2 sm:gap-3 grid-cols-1 sm:grid-cols-4">
            <Button
              onClick={() => handleCommand("STATUS")}
              disabled={!isConnected}
              variant="outline"
              className="dark:border-slate-600 dark:hover:bg-slate-700 text-sm"
            >
              Device Status
            </Button>

            <Button
              onClick={() => handleCommand("PEAK")}
              disabled={!isConnected}
              variant="outline"
              className="dark:border-slate-600 dark:hover:bg-slate-700 text-sm"
            >
              Peak Values
            </Button>

            <Button
              onClick={() => handleCommand("ADDRESS")}
              disabled={!isConnected}
              variant="outline"
              className="dark:border-slate-600 dark:hover:bg-slate-700 text-sm"
            >
              Device Address
            </Button>

            <Button
              onClick={() => handleCommand("TEST")}
              disabled={!isConnected}
              variant="outline"
              className="dark:border-slate-600 dark:hover:bg-slate-700 text-sm flex items-center space-x-1"
            >
              <TestTube className="h-4 w-4" />
              <span>Test Data</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Debug Commands */}
      <Card className="dark:bg-slate-800/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="text-slate-900 dark:text-slate-100">Debug Commands</CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">
            Troubleshooting and testing commands
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2 sm:gap-3 grid-cols-1 sm:grid-cols-3">
            <Button
              onClick={() => handleCommand("FORCE")}
              disabled={!isConnected}
              variant="outline"
              className="dark:border-slate-600 dark:hover:bg-slate-700 text-sm"
            >
              Force Transmit
            </Button>

            <Button
              onClick={() => handleCommand("HELP")}
              disabled={!isConnected}
              variant="outline"
              className="dark:border-slate-600 dark:hover:bg-slate-700 text-sm"
            >
              Help
            </Button>

            <Button
              onClick={() => handleCommand("CALIBRATE")}
              disabled={!isConnected}
              variant="outline"
              className="dark:border-slate-600 dark:hover:bg-slate-700 text-sm"
            >
              Calibrate
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Threshold Configuration */}
      <Card className="dark:bg-slate-800/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="text-slate-900 dark:text-slate-100">Alert Thresholds</CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">
            Configure alert thresholds for different parameters
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="threshold-type" className="text-slate-700 dark:text-slate-300">
                Parameter
              </Label>
              <Select value={thresholdType} onValueChange={setThresholdType}>
                <SelectTrigger className="dark:border-slate-600 dark:bg-slate-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="dark:bg-slate-800 dark:border-slate-600">
                  {thresholdOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value} className="dark:hover:bg-slate-700">
                      <div className="flex items-center space-x-2">
                        <option.icon className="h-4 w-4" />
                        <span>{option.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="threshold-value" className="text-slate-700 dark:text-slate-300">
                Threshold Value
              </Label>
              <Input
                id="threshold-value"
                type="number"
                step="0.01"
                value={thresholdValue}
                onChange={(e) => setThresholdValue(e.target.value)}
                placeholder="Enter threshold"
                className="dark:border-slate-600 dark:bg-slate-700 dark:placeholder-slate-400"
              />
            </div>

            <div className="flex items-end">
              <Button onClick={handleThresholdSet} disabled={!isConnected || !thresholdValue} className="w-full">
                Set Threshold
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Custom Command */}
      <Card>
        <CardHeader>
          <CardTitle>Custom Command</CardTitle>
          <CardDescription>Send custom commands to the device</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-2">
            <Input
              value={customCommand}
              onChange={(e) => setCustomCommand(e.target.value)}
              placeholder="Enter custom command (e.g., HELP, STATUS)"
              onKeyPress={(e) => e.key === "Enter" && handleCustomCommand()}
            />
            <Button onClick={handleCustomCommand} disabled={!isConnected || !customCommand.trim()}>
              Send
            </Button>
          </div>

          <div className="text-sm text-slate-600 dark:text-slate-400">
            <p>
              <strong>Available commands:</strong>
            </p>
            <p>HELP, STATUS, RESET, PEAK, START, STOP, REALTIME, THRESHOLD, TEST, FORCE, ADDRESS, CALIBRATE</p>
          </div>
        </CardContent>
      </Card>

      {/* Current Status Display */}
      {currentData && (
        <Card className="dark:bg-slate-800/50 dark:border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-900 dark:text-slate-100">Current Readings</CardTitle>
            <CardDescription className="text-slate-600 dark:text-slate-400">
              Live data from the connected device
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Voltage</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {currentData.voltage?.toFixed(2) || "--"} V
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Current</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {currentData.current?.toFixed(3) || "--"} A
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Power</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {currentData.power?.toFixed(2) || "--"} W
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Energy</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {currentData.energy?.toFixed(3) || "--"} kWh
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Frequency</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {currentData.frequency?.toFixed(1) || "--"} Hz
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Power Factor</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {currentData.pf?.toFixed(2) || "--"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
