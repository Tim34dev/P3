"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Zap, Activity, Gauge, TrendingUp, AlertTriangle, Power, Radio, DollarSign } from "lucide-react"
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts"
import { CostDashboard } from "@/components/cost-dashboard"
import type { PowerData, PeakData, AlertData, CostData, EnergyUsageData } from "@/types/power-data"

interface PowerDashboardProps {
  currentData: PowerData | null
  peakData: PeakData | null
  alerts: AlertData[]
  isRealTimeMode: boolean
  isDataLogging: boolean
  costData: CostData | null
  dailyUsageHistory: EnergyUsageData[]
}

export function PowerDashboard({
  currentData,
  peakData,
  alerts,
  isRealTimeMode,
  isDataLogging,
  costData,
  dailyUsageHistory,
}: PowerDashboardProps) {
  const formatValue = (value: number | undefined, unit: string, decimals = 2) => {
    if (value === undefined || isNaN(value)) return `-- ${unit}`
    return `${value.toFixed(decimals)} ${unit}`
  }

  const getStatusColor = (value: number | undefined, threshold: number, reverse = false) => {
    if (value === undefined || isNaN(value)) return "text-slate-400 dark:text-slate-500"
    if (reverse) {
      return value < threshold ? "text-red-500 dark:text-red-400" : "text-green-500 dark:text-green-400"
    }
    return value > threshold ? "text-red-500 dark:text-red-400" : "text-green-500 dark:text-green-400"
  }

  return (
    <div className="space-y-6">
      {/* Status Indicators */}
      <div className="flex flex-wrap gap-2">
        <Badge
          variant={isDataLogging ? "default" : "secondary"}
          className="flex items-center space-x-1 bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-100"
        >
          <Activity className="h-3 w-3" />
          <span className="text-xs">{isDataLogging ? "Logging Active" : "Logging Stopped"}</span>
        </Badge>
        <Badge
          variant={isRealTimeMode ? "default" : "secondary"}
          className="flex items-center space-x-1 bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-100"
        >
          <Radio className="h-3 w-3" />
          <span className="text-xs">{isRealTimeMode ? "Real-time Mode" : "Standard Mode"}</span>
        </Badge>
        {costData && (
          <Badge
            variant="outline"
            className="flex items-center space-x-1 bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-100"
          >
            <DollarSign className="h-3 w-3" />
            <span className="text-xs">Today: ₦{costData.dailyCost.toFixed(0)}</span>
          </Badge>
        )}
      </div>

      {/* Active Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.slice(0, 3).map((alert, index) => (
            <Alert key={index} variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{alert.message}</AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* Dashboard Tabs */}
      <Tabs defaultValue="metrics" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="metrics" className="flex items-center space-x-2">
            <Gauge className="h-4 w-4" />
            <span>Power Metrics</span>
          </TabsTrigger>
          <TabsTrigger value="costs" className="flex items-center space-x-2">
            <DollarSign className="h-4 w-4" />
            <span>Cost Analysis</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="metrics" className="space-y-6">
          {/* Main Metrics Grid */}
          <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {/* Voltage */}
            <Card className="dark:bg-slate-800/50 dark:border-slate-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-300">Voltage</CardTitle>
                <Zap className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </CardHeader>
              <CardContent>
                <div className={`text-xl sm:text-2xl font-bold ${getStatusColor(currentData?.voltage, 250)}`}>
                  {formatValue(currentData?.voltage, "V")}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Peak: {formatValue(peakData?.voltage, "V")}
                </p>
              </CardContent>
            </Card>

            {/* Current */}
            <Card className="dark:bg-slate-800/50 dark:border-slate-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-300">Current</CardTitle>
                <Activity className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              </CardHeader>
              <CardContent>
                <div className={`text-xl sm:text-2xl font-bold ${getStatusColor(currentData?.current, 20)}`}>
                  {formatValue(currentData?.current, "A", 3)}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Peak: {formatValue(peakData?.current, "A", 3)}
                </p>
              </CardContent>
            </Card>

            {/* Power */}
            <Card className="dark:bg-slate-800/50 dark:border-slate-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-300">Power</CardTitle>
                <Power className="h-4 w-4 text-green-600 dark:text-green-400" />
              </CardHeader>
              <CardContent>
                <div className={`text-xl sm:text-2xl font-bold ${getStatusColor(currentData?.power, 3000)}`}>
                  {formatValue(currentData?.power, "W")}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Peak: {formatValue(peakData?.power, "W")}
                </p>
              </CardContent>
            </Card>

            {/* Energy */}
            <Card className="dark:bg-slate-800/50 dark:border-slate-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-300">Energy</CardTitle>
                <TrendingUp className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {formatValue(currentData?.energy, "kWh", 3)}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Cost: ₦{((currentData?.energy || 0) * 220).toFixed(0)}
                </p>
              </CardContent>
            </Card>

            {/* Frequency */}
            <Card className="dark:bg-slate-800/50 dark:border-slate-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-300">Frequency</CardTitle>
                <Gauge className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              </CardHeader>
              <CardContent>
                <div className={`text-xl sm:text-2xl font-bold ${getStatusColor(currentData?.frequency, 45)}`}>
                  {formatValue(currentData?.frequency, "Hz", 1)}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Peak: {formatValue(peakData?.frequency, "Hz", 1)}
                </p>
              </CardContent>
            </Card>

            {/* Power Factor */}
            <Card className="dark:bg-slate-800/50 dark:border-slate-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-300">Power Factor</CardTitle>
                <Activity className="h-4 w-4 text-red-600 dark:text-red-400" />
              </CardHeader>
              <CardContent>
                <div className={`text-xl sm:text-2xl font-bold ${getStatusColor(currentData?.pf, 0.7, true)}`}>
                  {formatValue(currentData?.pf, "")}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Efficiency indicator</p>
              </CardContent>
            </Card>
          </div>

          {/* Real-time Chart */}
          {currentData && (
            <Card className="dark:bg-slate-800/50 dark:border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-900 dark:text-slate-100">Real-time Power Consumption</CardTitle>
                <CardDescription className="text-slate-600 dark:text-slate-400">
                  Live power monitoring over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px] sm:h-[300px] lg:h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[currentData]}>
                      <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-20" />
                      <XAxis dataKey="timestamp" stroke="currentColor" className="opacity-60" />
                      <YAxis stroke="currentColor" className="opacity-60" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "6px",
                          color: "hsl(var(--card-foreground))",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="power"
                        stroke="#3b82f6"
                        fill="#3b82f6"
                        fillOpacity={0.1}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="costs" className="space-y-6">
          <CostDashboard costData={costData} dailyUsageHistory={dailyUsageHistory} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
