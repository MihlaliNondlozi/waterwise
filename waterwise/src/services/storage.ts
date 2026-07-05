/**
 * Storage Service
 * Handles localStorage persistence with type safety
 */

import type {
  WaterWiseAppState,
  HouseholdProfile,
  MeterReading,
  ConsumptionRecord,
  NotificationSettings,
  UserPreferences,
  Achievement,
  WaterAlert,
} from "@/src/types/models"

const STORAGE_KEYS = {
  HOUSEHOLD: "waterwise_household",
  PREFERENCES: "waterwise_preferences",
  METER_READINGS: "waterwise_meter_readings",
  CONSUMPTION_RECORDS: "waterwise_consumption_records",
  RECOMMENDATIONS: "waterwise_recommendations",
  ALERTS: "waterwise_alerts",
  COMMUNITY_ALERTS: "waterwise_community_alerts",
  ACHIEVEMENTS: "waterwise_achievements",
  NOTIFICATIONS: "waterwise_notifications",
  LAST_SYNC: "waterwise_last_sync",
} as const

class StorageService {
  /**
   * Check if localStorage is available
   */
  private isLocalStorageAvailable(): boolean {
    if (typeof window === "undefined") return false
    try {
      const test = "__test__"
      localStorage.setItem(test, test)
      localStorage.removeItem(test)
      return true
    } catch {
      return false
    }
  }

  /**
   * Save data to localStorage
   */
  save<T>(key: string, data: T): boolean {
    if (!this.isLocalStorageAvailable()) return false
    try {
      const serialized = JSON.stringify(data)
      localStorage.setItem(key, serialized)
      return true
    } catch (error) {
      console.error(`Failed to save to localStorage: ${key}`, error)
      return false
    }
  }

  /**
   * Load data from localStorage
   */
  load<T>(key: string, defaultValue: T): T {
    if (!this.isLocalStorageAvailable()) return defaultValue
    try {
      const item = localStorage.getItem(key)
      if (item === null) return defaultValue
      return JSON.parse(item) as T
    } catch (error) {
      console.error(`Failed to load from localStorage: ${key}`, error)
      return defaultValue
    }
  }

  /**
   * Remove data from localStorage
   */
  remove(key: string): boolean {
    if (!this.isLocalStorageAvailable()) return false
    try {
      localStorage.removeItem(key)
      return true
    } catch {
      return false
    }
  }

  /**
   * Clear all WaterWise data
   */
  clearAll(): boolean {
    if (!this.isLocalStorageAvailable()) return false
    try {
      Object.values(STORAGE_KEYS).forEach((key) => {
        localStorage.removeItem(key)
      })
      return true
    } catch {
      return false
    }
  }

  // Household Profile
  saveHousehold(household: HouseholdProfile): boolean {
    return this.save(STORAGE_KEYS.HOUSEHOLD, household)
  }

  loadHousehold(): HouseholdProfile | null {
    return this.load<HouseholdProfile | null>(STORAGE_KEYS.HOUSEHOLD, null)
  }

  // Preferences
  savePreferences(preferences: UserPreferences): boolean {
    return this.save(STORAGE_KEYS.PREFERENCES, preferences)
  }

  loadPreferences(defaultValue: UserPreferences): UserPreferences {
    return this.load(STORAGE_KEYS.PREFERENCES, defaultValue)
  }

  // Meter Readings
  saveMeterReadings(readings: MeterReading[]): boolean {
    return this.save(STORAGE_KEYS.METER_READINGS, readings)
  }

  loadMeterReadings(): MeterReading[] {
    return this.load(STORAGE_KEYS.METER_READINGS, [])
  }

  // Consumption Records
  saveConsumptionRecords(records: ConsumptionRecord[]): boolean {
    return this.save(STORAGE_KEYS.CONSUMPTION_RECORDS, records)
  }

  loadConsumptionRecords(): ConsumptionRecord[] {
    return this.load(STORAGE_KEYS.CONSUMPTION_RECORDS, [])
  }

  // Notifications
  saveNotifications(settings: NotificationSettings): boolean {
    return this.save(STORAGE_KEYS.NOTIFICATIONS, settings)
  }

  loadNotifications(defaultValue: NotificationSettings): NotificationSettings {
    return this.load(STORAGE_KEYS.NOTIFICATIONS, defaultValue)
  }

  // Alerts
  saveAlerts(alerts: WaterAlert[]): boolean {
    return this.save(STORAGE_KEYS.ALERTS, alerts)
  }

  loadAlerts(): WaterAlert[] {
    return this.load(STORAGE_KEYS.ALERTS, [])
  }

  // Community Alerts
  saveCommunityAlerts(alerts: any[]): boolean {
    return this.save(STORAGE_KEYS.COMMUNITY_ALERTS, alerts)
  }

  loadCommunityAlerts(): any[] {
    return this.load(STORAGE_KEYS.COMMUNITY_ALERTS, [])
  }

  // Achievements
  saveAchievements(achievements: Achievement[]): boolean {
    return this.save(STORAGE_KEYS.ACHIEVEMENTS, achievements)
  }

  loadAchievements(): Achievement[] {
    return this.load(STORAGE_KEYS.ACHIEVEMENTS, [])
  }

  // Last sync timestamp
  saveLastSync(timestamp: number): boolean {
    return this.save(STORAGE_KEYS.LAST_SYNC, timestamp)
  }

  loadLastSync(): number {
    return this.load(STORAGE_KEYS.LAST_SYNC, 0)
  }

  /**
   * Export all app state for backup
   */
  exportAppState(): WaterWiseAppState | null {
    if (!this.isLocalStorageAvailable()) return null

    return {
      household: this.loadHousehold(),
      preferences: this.loadPreferences({
        theme: "system",
        language: "en",
        currency: "ZAR",
      }),
      meterReadings: this.loadMeterReadings(),
      consumptionRecords: this.loadConsumptionRecords(),
      recommendations: this.load("waterwise_recommendations", []),
      alerts: this.loadAlerts(),
      communityAlerts: this.loadCommunityAlerts(),
      achievements: this.loadAchievements(),
      notifications: this.loadNotifications({
        enabled: true,
        reminderTime: "09:00",
        leakAlerts: true,
        communityNotices: true,
        monthlyReport: true,
      }),
      isLoading: false,
      error: null,
    }
  }

  /**
   * Import app state from backup
   */
  importAppState(state: WaterWiseAppState): boolean {
    try {
      if (state.household) this.saveHousehold(state.household)
      this.savePreferences(state.preferences)
      this.saveMeterReadings(state.meterReadings)
      this.saveConsumptionRecords(state.consumptionRecords)
      this.save("waterwise_recommendations", state.recommendations)
      this.saveAlerts(state.alerts)
      this.saveCommunityAlerts(state.communityAlerts)
      this.saveAchievements(state.achievements)
      this.saveNotifications(state.notifications)
      return true
    } catch (error) {
      console.error("Failed to import app state", error)
      return false
    }
  }
}

export const storageService = new StorageService()
