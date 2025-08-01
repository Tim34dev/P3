"use client"

import { useState, useEffect, useCallback } from "react"
import type { PowerData, PeakData, AlertData, CostData, EnergyUsageData } from "@/types/power-data"

const RATE_PER_KWH = 220 // ₦220 per kWh

export function usePowerData() {
  const [currentData, setCurrentData] = useState<PowerData | null>(null)
  const [historicalData, setHistoricalData] = useState<PowerData[]>([])
  const [peakData, setPeakData] = useState<PeakData | null>(null)
  const [alerts, setAlerts] = useState<AlertData[]>([])
  const [isRealTimeMode, setIsRealTimeMode] = useState(false)
  const [isDataLogging, setIsDataLogging] = useState(false)
  const [costData, setCostData] = useState<CostData | null>(null)
  const [dailyUsageHistory, setDailyUsageHistory] = useState<EnergyUsageData[]>([])
  const [deviceStatus, setDeviceStatus] = useState<string>("Unknown")
  const [lastHeartbeat, setLastHeartbeat] = useState<number>(0)

  const parseDataMessage = useCallback((message: string) => {
    console.log("Received message:", message) // Debug log

    try {
      const trimmedMessage = message.trim()

      if (trimmedMessage.startsWith("DATA:")) {
        const parts = trimmedMessage.substring(5).split(",")
        console.log("DATA parts:", parts) // Debug log

        if (parts.length >= 8) {
          const data: PowerData = {
            deviceName: parts[0],
            timestamp: Date.now(), // Use current timestamp instead of Arduino timestamp
            voltage: Number.parseFloat(parts[2]),
            current: Number.parseFloat(parts[3]),
            power: Number.parseFloat(parts[4]),
            energy: Number.parseFloat(parts[5]),
            frequency: Number.parseFloat(parts[6]),
            pf: Number.parseFloat(parts[7]),
          }

          // Validate the parsed data
          const isValidData =
            !isNaN(data.voltage) &&
            !isNaN(data.current) &&
            !isNaN(data.power) &&
            !isNaN(data.energy) &&
            !isNaN(data.frequency) &&
            !isNaN(data.pf)

          if (isValidData) {
            console.log("Valid data received:", data) // Debug log
            setCurrentData(data)
            setHistoricalData((prev) => [...prev.slice(-99), data]) // Keep last 100 readings

            // Update peak data
            setPeakData((prev) => ({
              voltage: Math.max(prev?.voltage || 0, data.voltage || 0),
              current: Math.max(prev?.current || 0, data.current || 0),
              power: Math.max(prev?.power || 0, data.power || 0),
              frequency: Math.max(prev?.frequency || 0, data.frequency || 0),
            }))

            // Generate daily usage data from real energy readings
            const today = new Date().toISOString().split("T")[0]
            setDailyUsageHistory((prev) => {
              const existing = prev.find((entry) => entry.date === today)
              if (existing) {
                // Update today's data
                return prev.map((entry) =>
                  entry.date === today
                    ? {
                        ...entry,
                        energyUsed: data.energy || 0,
                        cost: (data.energy || 0) * RATE_PER_KWH,
                        averagePower: data.power || 0,
                        peakPower: Math.max(entry.peakPower, data.power || 0),
                      }
                    : entry,
                )
              } else {
                // Add new day's data
                return [
                  ...prev.slice(-29),
                  {
                    date: today,
                    energyUsed: data.energy || 0,
                    cost: (data.energy || 0) * RATE_PER_KWH,
                    averagePower: data.power || 0,
                    peakPower: data.power || 0,
                  },
                ]
              }
            })
          } else {
            console.error("Invalid data values:", data)
          }
        } else {
          console.error("Insufficient data parts:", parts.length)
        }
      } else if (trimmedMessage.startsWith("STATUS:")) {
        const parts = trimmedMessage.substring(7).split(",")
        console.log("STATUS parts:", parts) // Debug log

        if (parts.length >= 5) {
          setDeviceStatus(parts[0]) // Device name
          setIsDataLogging(parts[2] === "1")
          setIsRealTimeMode(parts[3] === "1")

          // If status includes current readings (parts 5-10)
          if (parts.length >= 11) {
            const statusData: PowerData = {
              deviceName: parts[0],
              timestamp: Date.now(),
              voltage: Number.parseFloat(parts[5]),
              current: Number.parseFloat(parts[6]),
              power: Number.parseFloat(parts[7]),
              energy: Number.parseFloat(parts[8]),
              frequency: Number.parseFloat(parts[9]),
              pf: Number.parseFloat(parts[10]),
            }

            const isValidData = !isNaN(statusData.voltage) && !isNaN(statusData.current)
            if (isValidData) {
              setCurrentData(statusData)
            }
          }
        }
      } else if (trimmedMessage.startsWith("PEAK:")) {
        const parts = trimmedMessage.substring(5).split(",")
        console.log("PEAK parts:", parts) // Debug log

        if (parts.length >= 4) {
          const peak: PeakData = {
            voltage: Number.parseFloat(parts[0]),
            current: Number.parseFloat(parts[1]),
            power: Number.parseFloat(parts[2]),
            frequency: Number.parseFloat(parts[3]),
          }
          setPeakData(peak)
        }
      } else if (trimmedMessage.startsWith("ALERT:")) {
        const alertMessage = trimmedMessage.substring(6)
        const alert: AlertData = {
          id: Date.now().toString(),
          message: alertMessage,
          timestamp: Date.now(),
          type: "warning",
        }
        setAlerts((prev) => [alert, ...prev.slice(0, 9)]) // Keep last 10 alerts
      } else if (trimmedMessage.startsWith("HEARTBEAT:")) {
        setLastHeartbeat(Date.now())
        console.log("Heartbeat received") // Debug log
      } else if (
        trimmedMessage.startsWith("INFO:") ||
        trimmedMessage.startsWith("ERROR:") ||
        trimmedMessage.startsWith("HELP:")
      ) {
        // Handle info/error/help messages
        const colonIndex = trimmedMessage.indexOf(":")
        const messageType = trimmedMessage.substring(0, colonIndex)
        const messageContent = trimmedMessage.substring(colonIndex + 1)

        const alert: AlertData = {
          id: Date.now().toString(),
          message: `${messageType}: ${messageContent}`,
          timestamp: Date.now(),
          type: messageType === "ERROR" ? "error" : "info",
        }
        setAlerts((prev) => [alert, ...prev.slice(0, 9)])
      } else {
        console.log("Unknown message format:", trimmedMessage)
      }
    } catch (error) {
      console.error("Error parsing data message:", error, "Message:", message)
    }
  }, [])

  // Calculate cost data based on energy usage
  const calculateCostData = useCallback((data: PowerData[]) => {
    if (data.length === 0) return null

    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

    // Filter data by time periods
    const todayData = data.filter((d) => new Date(d.timestamp) >= today)
    const weekData = data.filter((d) => new Date(d.timestamp) >= weekAgo)
    const monthData = data.filter((d) => new Date(d.timestamp) >= monthAgo)

    // Calculate energy usage (simplified - in real scenario, you'd integrate power over time)
    const calculateEnergyUsage = (dataPoints: PowerData[]) => {
      if (dataPoints.length === 0) return 0
      const latestEnergy = dataPoints[dataPoints.length - 1]?.energy || 0
      const earliestEnergy = dataPoints[0]?.energy || 0
      return Math.max(0, latestEnergy - earliestEnergy)
    }

    const dailyEnergyUsed = calculateEnergyUsage(todayData)
    const weeklyEnergyUsed = calculateEnergyUsage(weekData)
    const monthlyEnergyUsed = calculateEnergyUsage(monthData)

    return {
      dailyCost: dailyEnergyUsed * RATE_PER_KWH,
      weeklyCost: weeklyEnergyUsed * RATE_PER_KWH,
      monthlyCost: monthlyEnergyUsed * RATE_PER_KWH,
      dailyEnergyUsed,
      weeklyEnergyUsed,
      monthlyEnergyUsed,
      ratePerKwh: RATE_PER_KWH,
    }
  }, [])

  // Update cost data when historical data changes
  useEffect(() => {
    const costs = calculateCostData(historicalData)
    setCostData(costs)
  }, [historicalData, calculateCostData])

  return {
    currentData,
    historicalData,
    peakData,
    alerts,
    isRealTimeMode,
    isDataLogging,
    costData,
    dailyUsageHistory,
    deviceStatus,
    lastHeartbeat,
    parseDataMessage,
  }
}
