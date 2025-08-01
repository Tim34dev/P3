"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
} from "recharts"
import { TrendingUp, Download, Activity, Zap } from "lucide-react"
import type { PowerData } from "@/types/power-data"

interface DataHistoryProps {
  historicalData: PowerData[]
  sendCommand: (command: string) => void
}

export function DataHistory({ historicalData, sendCommand }: DataHistoryProps) {
  const [chartType, setChartType] = useState<"line" | "area" | "bar">("line")
  const [dataType, setDataType] = useState<keyof PowerData>("power")
  const [timeRange, setTimeRange] = useState("1h")

  // Remove the generateSampleData function entirely:
  // const generateSampleData = () => {
  //   const now = Date.now()
  //   const data = []
  //   for (let i = 59; i >= 0; i--) {
  //     data.push({
  //       timestamp: now - i * 60000, // Every minute
  //       voltage: 220 + Math.random() * 10 - 5,
  //       current: 5 + Math.random() * 3,
  //       power: 1000 + Math.random() * 500,
  //       energy: 10 + (59 - i) * 0.1,
  //       frequency: 50 + Math.random() * 2 - 1,
  //       pf: 0.8 + Math.random() * 0.2,
  //       time: new Date(now - i * 60000).toLocaleTimeString("en-US", {
  //         hour12: false,
  //         hour: "2-digit",
  //         minute: "2-digit",
  //       }),
  //     })
  //   }
  //   return data
  // }

  // Replace this line:
  // const sampleData = generateSampleData()
  // const displayData = historicalData.length > 0 ? historicalData : sampleData

  // With this:
  const displayData = historicalData.map((data) => ({
    ...data,
    time: new Date(data.timestamp).toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    }),
  }))

  const dataTypeOptions = [
    { value: "power", label: "Power (W)", color: "#3b82f6" },
    { value: "voltage", label: "Voltage (V)", color: "#10b981" },
    { value: "current", label: "Current (A)", color: "#f59e0b" },
    { value: "energy", label: "Energy (kWh)", color: "#8b5cf6" },
    { value: "frequency", label: "Frequency (Hz)", color: "#ef4444" },
    { value: "pf", label: "Power Factor", color: "#06b6d4" },
  ]

  const currentOption = dataTypeOptions.find((opt) => opt.value === dataType)

  const exportData = () => {
    const csvContent = [
      "Timestamp,Voltage,Current,Power,Energy,Frequency,PowerFactor",
      ...displayData.map(
        (row) =>
          `${new Date(row.timestamp).toISOString()},${row.voltage},${row.current},${row.power},${row.energy},${row.frequency},${row.pf}`,
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `power-data-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const renderChart = () => {
    const commonProps = {
      data: displayData,
      margin: { top: 5, right: 30, left: 20, bottom: 5 },
    }

    const chartProps = {
      stroke: "currentColor",
      className: "opacity-60",
    }

    switch (chartType) {
      case "area":
        return (
          <AreaChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" {...chartProps} />
            <XAxis dataKey="time" {...chartProps} />
            <YAxis {...chartProps} />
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
              dataKey={dataType}
              stroke={currentOption?.color}
              fill={currentOption?.color}
              fillOpacity={0.3}
              strokeWidth={2}
            />
          </AreaChart>
        )
      case "bar":
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" {...chartProps} />
            <XAxis dataKey="time" {...chartProps} />
            <YAxis {...chartProps} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "6px",
                color: "hsl(var(--card-foreground))",
              }}
            />
            <Bar dataKey={dataType} fill={currentOption?.color} />
          </BarChart>
        )
      default:
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" {...chartProps} />
            <XAxis dataKey="time" {...chartProps} />
            <YAxis {...chartProps} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "6px",
                color: "hsl(var(--card-foreground))",
              }}
            />
            <Line type="monotone" dataKey={dataType} stroke={currentOption?.color} strokeWidth={2} dot={false} />
          </LineChart>
        )
    }
  }

  const getStatistics = () => {
    if (displayData.length === 0) return null

    const values = displayData.map((d) => d[dataType] as number).filter((v) => !isNaN(v))
    if (values.length === 0) return null

    const min = Math.min(...values)
    const max = Math.max(...values)
    const avg = values.reduce((a, b) => a + b, 0) / values.length

    return { min, max, avg }
  }

  const stats = getStatistics()

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card className="dark:bg-slate-800/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-slate-900 dark:text-slate-100">
            <TrendingUp className="h-5 w-5" />
            <span>Data History</span>
          </CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">
            View and analyze historical power consumption data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:gap-4 grid-cols-2 sm:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Data Type</label>
              <Select value={dataType} onValueChange={(value) => setDataType(value as keyof PowerData)}>
                <SelectTrigger className="dark:border-slate-600 dark:bg-slate-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="dark:bg-slate-800 dark:border-slate-600">
                  {dataTypeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value} className="dark:hover:bg-slate-700">
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Chart Type</label>
              <Select value={chartType} onValueChange={(value) => setChartType(value as "line" | "area" | "bar")}>
                <SelectTrigger className="dark:border-slate-600 dark:bg-slate-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="dark:bg-slate-800 dark:border-slate-600">
                  <SelectItem value="line" className="dark:hover:bg-slate-700">
                    Line Chart
                  </SelectItem>
                  <SelectItem value="area" className="dark:hover:bg-slate-700">
                    Area Chart
                  </SelectItem>
                  <SelectItem value="bar" className="dark:hover:bg-slate-700">
                    Bar Chart
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Time Range</label>
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="dark:border-slate-600 dark:bg-slate-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="dark:bg-slate-800 dark:border-slate-600">
                  <SelectItem value="1h" className="dark:hover:bg-slate-700">
                    Last Hour
                  </SelectItem>
                  <SelectItem value="6h" className="dark:hover:bg-slate-700">
                    Last 6 Hours
                  </SelectItem>
                  <SelectItem value="24h" className="dark:hover:bg-slate-700">
                    Last 24 Hours
                  </SelectItem>
                  <SelectItem value="7d" className="dark:hover:bg-slate-700">
                    Last 7 Days
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                onClick={exportData}
                variant="outline"
                className="w-full bg-transparent dark:border-slate-600 dark:hover:bg-slate-700 text-sm"
              >
                <Download className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Export CSV</span>
                <span className="sm:hidden">Export</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      {stats && (
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3">
          <Card className="dark:bg-slate-800/50 dark:border-slate-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Minimum</p>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {stats.min.toFixed(2)}
                  </p>
                </div>
                <TrendingUp className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 dark:text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-slate-800/50 dark:border-slate-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Average</p>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {stats.avg.toFixed(2)}
                  </p>
                </div>
                <Activity className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 dark:text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-slate-800/50 dark:border-slate-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Maximum</p>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {stats.max.toFixed(2)}
                  </p>
                </div>
                <Zap className="h-6 w-6 sm:h-8 sm:w-8 text-red-600 dark:text-red-400" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Chart */}
      <Card className="dark:bg-slate-800/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0 text-slate-900 dark:text-slate-100">
            <span className="text-lg">{currentOption?.label} Over Time</span>
            <Badge variant="outline" className="self-start sm:self-auto dark:border-slate-600 dark:text-slate-300">
              {displayData.length} data points
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] sm:h-[400px] lg:h-[450px]">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card className="dark:bg-slate-800/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="text-slate-900 dark:text-slate-100">Recent Data Points</CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">
            Latest readings from the power monitor
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b dark:border-slate-700">
                  <th className="text-left p-2 text-slate-700 dark:text-slate-300 font-medium">Time</th>
                  <th className="text-left p-2 text-slate-700 dark:text-slate-300 font-medium">Voltage (V)</th>
                  <th className="text-left p-2 text-slate-700 dark:text-slate-300 font-medium">Current (A)</th>
                  <th className="text-left p-2 text-slate-700 dark:text-slate-300 font-medium">Power (W)</th>
                  <th className="text-left p-2 text-slate-700 dark:text-slate-300 font-medium">Energy (kWh)</th>
                  <th className="text-left p-2 text-slate-700 dark:text-slate-300 font-medium">Frequency (Hz)</th>
                  <th className="text-left p-2 text-slate-700 dark:text-slate-300 font-medium">PF</th>
                </tr>
              </thead>
              <tbody>
                {displayData
                  .slice(-10)
                  .reverse()
                  .map((row, index) => (
                    <tr
                      key={index}
                      className="border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50"
                    >
                      <td className="p-2 font-mono text-slate-900 dark:text-slate-100">{row.time}</td>
                      <td className="p-2 text-slate-900 dark:text-slate-100">{row.voltage?.toFixed(2) || "--"}</td>
                      <td className="p-2 text-slate-900 dark:text-slate-100">{row.current?.toFixed(3) || "--"}</td>
                      <td className="p-2 text-slate-900 dark:text-slate-100">{row.power?.toFixed(2) || "--"}</td>
                      <td className="p-2 text-slate-900 dark:text-slate-100">{row.energy?.toFixed(3) || "--"}</td>
                      <td className="p-2 text-slate-900 dark:text-slate-100">{row.frequency?.toFixed(1) || "--"}</td>
                      <td className="p-2 text-slate-900 dark:text-slate-100">{row.pf?.toFixed(2) || "--"}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
