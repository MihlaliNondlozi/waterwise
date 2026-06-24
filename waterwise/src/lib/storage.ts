import type { AppSettings, MeterReading } from "./types"
import { defaultSettings, mockReadings } from "@/src/data/mockData"

const READINGS_KEY = "waterwise-readings"
const SETTINGS_KEY = "waterwise-settings"

export function getReadings(): MeterReading[] {
  if (typeof window === "undefined") return mockReadings
  const stored = localStorage.getItem(READINGS_KEY)
  if (!stored) {
    localStorage.setItem(READINGS_KEY, JSON.stringify(mockReadings))
    return mockReadings
  }
  return JSON.parse(stored) as MeterReading[]
}

export function saveReading(reading: MeterReading): MeterReading[] {
  const readings = getReadings()
  const updated = [reading, ...readings.filter((r) => r.id !== reading.id)]
  localStorage.setItem(READINGS_KEY, JSON.stringify(updated))
  return updated
}

export function getSettings(): AppSettings {
  if (typeof window === "undefined") return defaultSettings
  const stored = localStorage.getItem(SETTINGS_KEY)
  if (!stored) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultSettings))
    return defaultSettings
  }
  return { ...defaultSettings, ...JSON.parse(stored) }
}

export function saveSettings(settings: Partial<AppSettings>): AppSettings {
  const current = getSettings()
  const updated = { ...current, ...settings }
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated))
  return updated
}
