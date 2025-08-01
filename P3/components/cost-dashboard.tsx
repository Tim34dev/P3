"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { DollarSign, TrendingUp, TrendingDown, Calendar, Zap, BarChart3 } from "lucide-react"
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from "recharts"
import type { CostData, EnergyUsageData } from "@/types/power-data"

interface CostDashboardProps {
  costData: CostData | null
  dailyUsageHistory: EnergyUsageData[]
}

export function CostDashboard({ costData, dailyUsageHistory }: CostDashboardProps) {
  if (!costData) {
    return (
      <Card className="dark:bg-slate-800/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-slate-900 dark:text-slate-100">
            <DollarSign className="h-5 w-5" />
            <span>Energy Cost Analysis</span>
          </CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">Loading cost data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatEnergy = (energy: number) => {
    return `${energy.toFixed(3)} kWh`
  }

  // Calculate trends
  const todayUsage = dailyUsageHistory.length > 0 ? dailyUsageHistory[dailyUsageHistory.length - 1] : null
  const yesterdayUsage = dailyUsageHistory.length > 1 ? dailyUsageHistory[dailyUsageHistory.length - 2] : null
  const dailyTrend =
    todayUsage && yesterdayUsage ? ((todayUsage.cost - yesterdayUsage.cost) / yesterdayUsage.cost) * 100 : 0

  const weeklyAverage =
    dailyUsageHistory.length > 0
      ? dailyUsageHistory.slice(-7).reduce((sum, day) => sum + day.cost, 0) / Math.min(7, dailyUsageHistory.length)
      : 0
  const monthlyAverage =
    dailyUsageHistory.length > 0
      ? dailyUsageHistory.reduce((sum, day) => sum + day.cost, 0) / dailyUsageHistory.length
      : 0

  // Prepare chart data - only show if we have data
  const chartData =
    dailyUsageHistory.length > 0
      ? dailyUsageHistory.slice(-14).map((day) => ({
          ...day,
          formattedDate: new Date(day.date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
        }))
      : []

  return (
    <div className="space-y-6">
      {/* Cost Overview Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {/* Daily Cost */}
        <Card className="dark:bg-slate-800/50 dark:border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-300">Today's Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              {formatCurrency(costData.dailyCost)}
            </div>
            <div className="flex items-center space-x-2 mt-1">
              <p className="text-xs text-slate-600 dark:text-slate-400">{formatEnergy(costData.dailyEnergyUsed)}</p>
              {dailyTrend !== 0 && (
                <Badge
                  variant={dailyTrend > 0 ? "destructive" : "default"}
                  className={`text-xs ${
                    dailyTrend > 0
                      ? "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-100"
                      : "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-100"
                  }`}
                >
                  {dailyTrend > 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                  {Math.abs(dailyTrend).toFixed(1)}%
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Weekly Cost */}
        <Card className="dark:bg-slate-800/50 dark:border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-300">This Week</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              {formatCurrency(costData.weeklyCost)}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{formatEnergy(costData.weeklyEnergyUsed)}</p>
          </CardContent>
        </Card>

        {/* Monthly Cost */}
        <Card className="dark:bg-slate-800/50 dark:border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-300">This Month</CardTitle>
            <BarChart3 className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              {formatCurrency(costData.monthlyCost)}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {formatEnergy(costData.monthlyEnergyUsed)}
            </p>
          </CardContent>
        </Card>

        {/* Rate Info */}
        <Card className="dark:bg-slate-800/50 dark:border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-300">Rate</CardTitle>
            <Zap className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              ₦{costData.ratePerKwh}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">per kWh</p>
          </CardContent>
        </Card>
      </div>

      {/* Usage Statistics */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-3">
        <Card className="dark:bg-slate-800/50 dark:border-slate-700">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-300">Daily Average</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-slate-900 dark:text-slate-100">{formatCurrency(weeklyAverage)}</div>
            <p className="text-xs text-slate-600 dark:text-slate-400">Last 7 days</p>
            <Progress value={(weeklyAverage / (costData.dailyCost || 1)) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="dark:bg-slate-800/50 dark:border-slate-700">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-300">Monthly Average</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-slate-900 dark:text-slate-100">{formatCurrency(monthlyAverage)}</div>
            <p className="text-xs text-slate-600 dark:text-slate-400">Last 30 days</p>
            <Progress value={(monthlyAverage / (costData.dailyCost || 1)) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="dark:bg-slate-800/50 dark:border-slate-700">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-700 dark:text-slate-300">Projected Monthly</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {formatCurrency(costData.dailyCost * 30)}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">Based on today's usage</p>
            <Progress
              value={Math.min(100, ((costData.dailyCost * 30) / (costData.monthlyCost || 1)) * 100)}
              className="mt-2"
            />
          </CardContent>
        </Card>
      </div>

      {/* Cost Trend Chart */}
      <Card className="dark:bg-slate-800/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="text-slate-900 dark:text-slate-100">Daily Cost Trend</CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">
            Energy costs over the last 14 days
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[250px] sm:h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              {chartData.length > 0 && (
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-20" />
                  <XAxis dataKey="formattedDate" stroke="currentColor" className="opacity-60" fontSize={12} />
                  <YAxis
                    stroke="currentColor"
                    className="opacity-60"
                    fontSize={12}
                    tickFormatter={(value) => `₦${value}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                      color: "hsl(var(--card-foreground))",
                    }}
                    formatter={(value: number) => [formatCurrency(value), "Cost"]}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Area
                    type="monotone"
                    dataKey="cost"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Energy Usage Chart */}
      <Card className="dark:bg-slate-800/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="text-slate-900 dark:text-slate-100">Energy Usage Pattern</CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">
            Daily energy consumption over the last 14 days
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[250px] sm:h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              {chartData.length > 0 && (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-20" />
                  <XAxis dataKey="formattedDate" stroke="currentColor" className="opacity-60" fontSize={12} />
                  <YAxis
                    stroke="currentColor"
                    className="opacity-60"
                    fontSize={12}
                    tickFormatter={(value) => `${value} kWh`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                      color: "hsl(var(--card-foreground))",
                    }}
                    formatter={(value: number) => [`${value.toFixed(3)} kWh`, "Energy Used"]}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Bar dataKey="energyUsed" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
