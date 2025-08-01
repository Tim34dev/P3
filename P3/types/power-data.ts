export interface PowerData {
  deviceName?: string
  timestamp: number
  voltage?: number
  current?: number
  power?: number
  energy?: number
  frequency?: number
  pf?: number
}

export interface PeakData {
  voltage?: number
  current?: number
  power?: number
  frequency?: number
}

export interface AlertData {
  id: string
  message: string
  timestamp: number
  type: "warning" | "error" | "info"
}

export interface EnergyUsageData {
  date: string
  energyUsed: number
  cost: number
  averagePower: number
  peakPower: number
}

export interface CostData {
  dailyCost: number
  weeklyCost: number
  monthlyCost: number
  dailyEnergyUsed: number
  weeklyEnergyUsed: number
  monthlyEnergyUsed: number
  ratePerKwh: number
}
