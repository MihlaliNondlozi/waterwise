export type EfficiencyLevel = "Excellent" | "Good" | "Average" | "High Usage"

export interface MeterReading {
  id: string
  month: string
  year: number
  meterReading: number
  usage: number
  cost: number
  capturedAt: string
}

export interface HouseholdPreferences {
  householdSize: number
  pool: boolean
  garden: boolean
  pets: number
}

export interface NotificationSettings {
  enabled: boolean
  time: string
}

export interface AppSettings {
  theme: "light" | "dark"
  household: HouseholdPreferences
  notifications: NotificationSettings
}

export interface Recommendation {
  id: string
  title: string
  description: string
  priority: "high" | "medium" | "low"
}

export interface CommunityAlert {
  id: string
  title: string
  message: string
  date: string
  type: "maintenance" | "restriction" | "outage" | "info"
  municipality: string
}

export interface Plumber {
  id: string
  name: string
  distance: string
  phone: string
  lat: number
  lng: number
}

export interface OCRResult {
  reading: string
  confidence: number
  rawText: string
}

export interface EncouragementMessage {
  title: string
  message: string
  tone: "positive" | "neutral" | "warning"
}
