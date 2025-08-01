"use client"

import { useState, useEffect, useCallback } from "react"
import emailjs from "@emailjs/browser"
import type { PowerData, EnergyUsageData, CostData } from "@/types/power-data"

interface EmailConfig {
  serviceId: string
  templateId: string
  publicKey: string
  recipientEmail: string
  enabled: boolean
  sendTime: string // Format: "07:00"
}

interface EmailServiceState {
  isConfigured: boolean
  isEnabled: boolean
  lastSent: string | null
  nextScheduled: string | null
  error: string | null
}

export function useEmailService() {
  const [config, setConfig] = useState<EmailConfig>({
    serviceId: "",
    templateId: "",
    publicKey: "",
    recipientEmail: "",
    enabled: false,
    sendTime: "07:00",
  })

  const [state, setState] = useState<EmailServiceState>({
    isConfigured: false,
    isEnabled: false,
    lastSent: null,
    nextScheduled: null,
    error: null,
  })

  // Load configuration from localStorage
  useEffect(() => {
    const savedConfig = localStorage.getItem("pzem-email-config")
    if (savedConfig) {
      try {
        const parsedConfig = JSON.parse(savedConfig)
        setConfig(parsedConfig)
        setState((prev) => ({
          ...prev,
          isConfigured: !!(parsedConfig.serviceId && parsedConfig.templateId && parsedConfig.publicKey),
          isEnabled: parsedConfig.enabled,
        }))
      } catch (error) {
        console.error("Failed to load email config:", error)
      }
    }

    const lastSent = localStorage.getItem("pzem-email-last-sent")
    if (lastSent) {
      setState((prev) => ({ ...prev, lastSent }))
    }
  }, [])

  // Save configuration to localStorage
  const saveConfig = useCallback(
    (newConfig: Partial<EmailConfig>) => {
      const updatedConfig = { ...config, ...newConfig }
      setConfig(updatedConfig)
      localStorage.setItem("pzem-email-config", JSON.stringify(updatedConfig))
      setState((prev) => ({
        ...prev,
        isConfigured: !!(updatedConfig.serviceId && updatedConfig.templateId && updatedConfig.publicKey),
        isEnabled: updatedConfig.enabled,
      }))
    },
    [config],
  )

  // Calculate next scheduled send time
  const calculateNextSendTime = useCallback(() => {
    if (!config.enabled || !config.sendTime) return null

    const now = new Date()
    const [hours, minutes] = config.sendTime.split(":").map(Number)

    const nextSend = new Date()
    nextSend.setHours(hours, minutes, 0, 0)

    // If the time has passed today, schedule for tomorrow
    if (nextSend <= now) {
      nextSend.setDate(nextSend.getDate() + 1)
    }

    return nextSend.toISOString()
  }, [config.enabled, config.sendTime])

  // Update next scheduled time
  useEffect(() => {
    const nextScheduled = calculateNextSendTime()
    setState((prev) => ({ ...prev, nextScheduled }))
  }, [calculateNextSendTime])

  // Initialize EmailJS
  useEffect(() => {
    if (config.publicKey) {
      emailjs.init(config.publicKey)
    }
  }, [config.publicKey])

  // Generate email content
  const generateEmailContent = useCallback(
    (dailyUsage: EnergyUsageData[], costData: CostData | null, currentData: PowerData | null) => {
      const today = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })

      const todayUsage = dailyUsage.length > 0 ? dailyUsage[dailyUsage.length - 1] : null
      const yesterdayUsage = dailyUsage.length > 1 ? dailyUsage[dailyUsage.length - 2] : null

      const trend =
        todayUsage && yesterdayUsage
          ? ((todayUsage.energyUsed - yesterdayUsage.energyUsed) / yesterdayUsage.energyUsed) * 100
          : 0

      const weeklyAverage =
        dailyUsage.length > 0
          ? dailyUsage.slice(-7).reduce((sum, day) => sum + day.energyUsed, 0) / Math.min(7, dailyUsage.length)
          : 0

      return {
        subject: `Daily Energy Report - ${today}`,
        html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #3b82f6, #1e40af); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
            .content { background: #f8fafc; padding: 20px; }
            .metric { background: white; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #3b82f6; }
            .metric-value { font-size: 24px; font-weight: bold; color: #1e40af; }
            .metric-label { color: #64748b; font-size: 14px; }
            .trend-up { color: #ef4444; }
            .trend-down { color: #10b981; }
            .footer { background: #e2e8f0; padding: 15px; text-align: center; font-size: 12px; color: #64748b; border-radius: 0 0 8px 8px; }
            .alert { background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; padding: 10px; border-radius: 4px; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⚡ PZEM Power Monitor</h1>
              <h2>Daily Energy Usage Report</h2>
              <p>${today}</p>
            </div>
            
            <div class="content">
              ${
                todayUsage
                  ? `
                <div class="metric">
                  <div class="metric-label">Today's Energy Usage</div>
                  <div class="metric-value">${todayUsage.energyUsed.toFixed(3)} kWh</div>
                  <div class="metric-label">Cost: ₦${todayUsage.cost.toFixed(0)}</div>
                </div>
                
                <div class="metric">
                  <div class="metric-label">Peak Power</div>
                  <div class="metric-value">${todayUsage.peakPower.toFixed(0)} W</div>
                  <div class="metric-label">Average: ${todayUsage.averagePower.toFixed(0)} W</div>
                </div>
              `
                  : '<div class="alert">No usage data available for today</div>'
              }
              
              ${
                trend !== 0
                  ? `
                <div class="metric">
                  <div class="metric-label">Usage Trend (vs Yesterday)</div>
                  <div class="metric-value ${trend > 0 ? "trend-up" : "trend-down"}">
                    ${trend > 0 ? "↑" : "↓"} ${Math.abs(trend).toFixed(1)}%
                  </div>
                </div>
              `
                  : ""
              }
              
              <div class="metric">
                <div class="metric-label">7-Day Average</div>
                <div class="metric-value">${weeklyAverage.toFixed(3)} kWh/day</div>
                <div class="metric-label">Weekly Cost: ₦${(weeklyAverage * 7 * 220).toFixed(0)}</div>
              </div>
              
              ${
                costData
                  ? `
                <div class="metric">
                  <div class="metric-label">Monthly Projection</div>
                  <div class="metric-value">₦${costData.monthlyCost.toFixed(0)}</div>
                  <div class="metric-label">${costData.monthlyEnergyUsed.toFixed(1)} kWh</div>
                </div>
              `
                  : ""
              }
              
              ${
                currentData
                  ? `
                <div class="metric">
                  <div class="metric-label">Current Status</div>
                  <div style="display: flex; justify-content: space-between; font-size: 14px;">
                    <span>Voltage: ${currentData.voltage?.toFixed(1) || "--"} V</span>
                    <span>Current: ${currentData.current?.toFixed(2) || "--"} A</span>
                    <span>Power: ${currentData.power?.toFixed(0) || "--"} W</span>
                  </div>
                </div>
              `
                  : ""
              }
            </div>
            
            <div class="footer">
              <p>Generated by PZEM Power Monitor PWA</p>
              <p>Report generated at ${new Date().toLocaleString()}</p>
            </div>
          </div>
        </body>
        </html>
      `,
        text: `
Daily Energy Usage Report - ${today}

${
  todayUsage
    ? `
Today's Usage: ${todayUsage.energyUsed.toFixed(3)} kWh (₦${todayUsage.cost.toFixed(0)})
Peak Power: ${todayUsage.peakPower.toFixed(0)} W
Average Power: ${todayUsage.averagePower.toFixed(0)} W
`
    : "No usage data available for today"
}

${trend !== 0 ? `Usage Trend: ${trend > 0 ? "+" : ""}${trend.toFixed(1)}% vs yesterday` : ""}

7-Day Average: ${weeklyAverage.toFixed(3)} kWh/day
${costData ? `Monthly Projection: ₦${costData.monthlyCost.toFixed(0)} (${costData.monthlyEnergyUsed.toFixed(1)} kWh)` : ""}

${
  currentData
    ? `
Current Status:
- Voltage: ${currentData.voltage?.toFixed(1) || "--"} V
- Current: ${currentData.current?.toFixed(2) || "--"} A  
- Power: ${currentData.power?.toFixed(0) || "--"} W
`
    : ""
}

Generated by PZEM Power Monitor PWA at ${new Date().toLocaleString()}
      `,
      }
    },
    [],
  )

  // Send email function
  const sendDailyReport = useCallback(
    async (dailyUsage: EnergyUsageData[], costData: CostData | null, currentData: PowerData | null) => {
      if (!state.isConfigured || !config.enabled) {
        throw new Error("Email service not configured or disabled")
      }

      try {
        const emailContent = generateEmailContent(dailyUsage, costData, currentData)

        const templateParams = {
          to_email: config.recipientEmail,
          subject: emailContent.subject,
          html_content: emailContent.html,
          text_content: emailContent.text,
          from_name: "PZEM Power Monitor",
          reply_to: "noreply@powermonitor.local",
        }

        const response = await emailjs.send(config.serviceId, config.templateId, templateParams)

        if (response.status === 200) {
          const now = new Date().toISOString()
          localStorage.setItem("pzem-email-last-sent", now)
          setState((prev) => ({
            ...prev,
            lastSent: now,
            error: null,
            nextScheduled: calculateNextSendTime(),
          }))
          return { success: true, message: "Email sent successfully" }
        } else {
          throw new Error(`Email service returned status: ${response.status}`)
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Failed to send email"
        setState((prev) => ({ ...prev, error: errorMessage }))
        throw new Error(errorMessage)
      }
    },
    [state.isConfigured, config, generateEmailContent, calculateNextSendTime],
  )

  // Test email function
  const sendTestEmail = useCallback(async () => {
    const testUsage: EnergyUsageData[] = [
      {
        date: new Date().toISOString().split("T")[0],
        energyUsed: 12.5,
        cost: 2750,
        averagePower: 520,
        peakPower: 1200,
      },
    ]

    const testCostData: CostData = {
      dailyCost: 2750,
      weeklyCost: 19250,
      monthlyCost: 82500,
      dailyEnergyUsed: 12.5,
      weeklyEnergyUsed: 87.5,
      monthlyEnergyUsed: 375,
      ratePerKwh: 220,
    }

    const testCurrentData: PowerData = {
      timestamp: Date.now(),
      voltage: 230.5,
      current: 2.26,
      power: 520,
      energy: 12.5,
      frequency: 50.0,
      pf: 0.95,
    }

    return await sendDailyReport(testUsage, testCostData, testCurrentData)
  }, [sendDailyReport])

  // Check if it's time to send daily report
  const checkScheduledSend = useCallback(
    (dailyUsage: EnergyUsageData[], costData: CostData | null, currentData: PowerData | null) => {
      if (!config.enabled || !state.nextScheduled) return

      const now = new Date()
      const scheduledTime = new Date(state.nextScheduled)

      if (now >= scheduledTime) {
        // Check if we already sent today
        const today = now.toISOString().split("T")[0]
        const lastSentDate = state.lastSent ? new Date(state.lastSent).toISOString().split("T")[0] : null

        if (lastSentDate !== today) {
          sendDailyReport(dailyUsage, costData, currentData)
            .then(() => {
              console.log("Scheduled daily email sent successfully")
            })
            .catch((error) => {
              console.error("Failed to send scheduled email:", error)
            })
        }
      }
    },
    [config.enabled, state.nextScheduled, state.lastSent, sendDailyReport],
  )

  return {
    config,
    state,
    saveConfig,
    sendDailyReport,
    sendTestEmail,
    checkScheduledSend,
  }
}
