"use client"

/**
 * WaterWise Context
 * Centralized application state management
 * Handles all data operations, calculations, and localStorage persistence
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from "react"
import type {
  WaterWiseAppState,
  HouseholdProfile,
  MeterReading,
  ConsumptionRecord,
  WaterRecommendation,
  WaterAlert,
  CommunityAlert,
  Achievement,
  NotificationSettings,
  UserPreferences,
} from "@/src/types/models"
import { storageService } from "@/src/services/storage"
import { seedData } from "@/src/services/seedData"
import { calculations } from "@/src/services/calculations"

interface WaterWiseContextType extends WaterWiseAppState {
  // Household actions
  setHousehold: (household: HouseholdProfile) => void
  updateHousehold: (updates: Partial<HouseholdProfile>) => void

  // Meter reading actions
  addMeterReading: (reading: MeterReading) => void
  updateMeterReading: (id: string, updates: Partial<MeterReading>) => void
  getMeterReadingById: (id: string) => MeterReading | undefined
  getLatestMeterReading: () => MeterReading | undefined

  // Consumption record actions
  addConsumptionRecord: (record: ConsumptionRecord) => void
  updateConsumptionRecord: (id: string, updates: Partial<ConsumptionRecord>) => void
  getConsumptionRecordById: (id: string) => ConsumptionRecord | undefined
  getLatestConsumptionRecord: () => ConsumptionRecord | undefined
  getConsumptionByMonth: (month: string, year: number) => ConsumptionRecord | undefined

  // Recommendation actions
  addRecommendation: (recommendation: WaterRecommendation) => void
  removeRecommendation: (id: string) => void
  clearRecommendations: () => void

  // Alert actions
  addAlert: (alert: WaterAlert) => void
  dismissAlert: (id: string) => void
  getUnreadAlerts: () => WaterAlert[]
  getCriticalAlerts: () => WaterAlert[]

  // Community alert actions
  addCommunityAlert: (alert: CommunityAlert) => void
  removeCommunityAlert: (id: string) => void
  markCommunityAlertAsRead: (id: string) => void
  getUnreadCommunityAlerts: () => CommunityAlert[]

  // Achievement actions
  unlockAchievement: (id: string) => void
  getUnlockedAchievements: () => Achievement[]

  // Preferences actions
  updatePreferences: (preferences: Partial<UserPreferences>) => void
  updateNotifications: (settings: NotificationSettings) => void

  // Utility actions
  calculateMonthlyAnalysis: (month: string, year: number) => any
  exportData: () => WaterWiseAppState | null
  importData: (state: WaterWiseAppState) => boolean
  resetAppData: () => void
}

const WaterWiseContext = createContext<WaterWiseContextType | undefined>(undefined)

const defaultPreferences: UserPreferences = {
  theme: "system",
  language: "en",
  currency: "ZAR",
}

const defaultNotifications: NotificationSettings = {
  enabled: true,
  reminderTime: "09:00",
  leakAlerts: true,
  communityNotices: true,
  monthlyReport: true,
}

const defaultAppState: WaterWiseAppState = {
  household: null,
  preferences: defaultPreferences,
  meterReadings: [],
  consumptionRecords: [],
  recommendations: [],
  alerts: [],
  communityAlerts: [],
  achievements: [],
  notifications: defaultNotifications,
  isLoading: true,
  error: null,
}

export function WaterWiseProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WaterWiseAppState>(defaultAppState)
  const [isHydrated, setIsHydrated] = useState(false)

  // Initialize state from localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return

    const loadInitialState = () => {
      try {
        // Load persisted data
        const household = storageService.loadHousehold()
        const preferences = storageService.loadPreferences(defaultPreferences)
        let meterReadings = storageService.loadMeterReadings()
        let consumptionRecords = storageService.loadConsumptionRecords()
        const recommendations = storageService.load(
          "waterwise_recommendations",
          []
        ) as WaterRecommendation[]
        const alerts = storageService.loadAlerts()
        const communityAlerts = storageService.loadCommunityAlerts()
        const achievements = storageService.loadAchievements()
        const notifications = storageService.loadNotifications(defaultNotifications)

        // Seed historical data if needed (first run)
        if (seedData.shouldSeedData(meterReadings)) {
          const { readings, consumption } = seedData.getSeedData()
          meterReadings = readings
          consumptionRecords = consumption

          // Persist seeded data
          storageService.saveMeterReadings(readings)
          storageService.saveConsumptionRecords(consumption)
        }

        setState({
          household,
          preferences,
          meterReadings,
          consumptionRecords,
          recommendations,
          alerts,
          communityAlerts,
          achievements,
          notifications,
          isLoading: false,
          error: null,
        })
      } catch (error) {
        console.error("Failed to load initial state:", error)
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: "Failed to load app state",
        }))
      }

      setIsHydrated(true)
    }

    loadInitialState()
  }, [])

  // Persist state changes to localStorage
  const persistState = useCallback((newState: WaterWiseAppState) => {
    if (!isHydrated) return

    if (newState.household) storageService.saveHousehold(newState.household)
    storageService.savePreferences(newState.preferences)
    storageService.saveMeterReadings(newState.meterReadings)
    storageService.saveConsumptionRecords(newState.consumptionRecords)
    storageService.save("waterwise_recommendations", newState.recommendations)
    storageService.saveAlerts(newState.alerts)
    storageService.saveCommunityAlerts(newState.communityAlerts)
    storageService.saveAchievements(newState.achievements)
    storageService.saveNotifications(newState.notifications)
  }, [isHydrated])

  // Household actions
  const setHousehold = useCallback(
    (household: HouseholdProfile) => {
      const newState = { ...state, household }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const updateHousehold = useCallback(
    (updates: Partial<HouseholdProfile>) => {
      if (!state.household) return
      const updated = { ...state.household, ...updates, updatedAt: new Date().toISOString() }
      const newState = { ...state, household: updated }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  // Meter reading actions
  const addMeterReading = useCallback(
    (reading: MeterReading) => {
      const newState = {
        ...state,
        meterReadings: [...state.meterReadings, reading],
      }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const updateMeterReading = useCallback(
    (id: string, updates: Partial<MeterReading>) => {
      const newState = {
        ...state,
        meterReadings: state.meterReadings.map((r) =>
          r.id === id ? { ...r, ...updates } : r
        ),
      }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const getMeterReadingById = useCallback(
    (id: string) => state.meterReadings.find((r) => r.id === id),
    [state.meterReadings]
  )

  const getLatestMeterReading = useCallback(
    () =>
      [...state.meterReadings].sort(
        (a, b) =>
          new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime()
      )[0],
    [state.meterReadings]
  )

  // Consumption record actions
  const addConsumptionRecord = useCallback(
    (record: ConsumptionRecord) => {
      const newState = {
        ...state,
        consumptionRecords: [...state.consumptionRecords, record],
      }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const updateConsumptionRecord = useCallback(
    (id: string, updates: Partial<ConsumptionRecord>) => {
      const newState = {
        ...state,
        consumptionRecords: state.consumptionRecords.map((r) =>
          r.id === id ? { ...r, ...updates } : r
        ),
      }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const getConsumptionRecordById = useCallback(
    (id: string) => state.consumptionRecords.find((r) => r.id === id),
    [state.consumptionRecords]
  )

  const getLatestConsumptionRecord = useCallback(
    () =>
      [...state.consumptionRecords].sort(
        (a, b) =>
          new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
      )[0],
    [state.consumptionRecords]
  )

  const getConsumptionByMonth = useCallback(
    (month: string, year: number) =>
      state.consumptionRecords.find(
        (r) => r.month.toLowerCase() === month.toLowerCase() && r.year === year
      ),
    [state.consumptionRecords]
  )

  // Recommendation actions
  const addRecommendation = useCallback(
    (recommendation: WaterRecommendation) => {
      const newState = {
        ...state,
        recommendations: [...state.recommendations, recommendation],
      }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const removeRecommendation = useCallback(
    (id: string) => {
      const newState = {
        ...state,
        recommendations: state.recommendations.filter((r) => r.id !== id),
      }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const clearRecommendations = useCallback(() => {
    const newState = { ...state, recommendations: [] }
    setState(newState)
    persistState(newState)
  }, [state, persistState])

  // Alert actions
  const addAlert = useCallback(
    (alert: WaterAlert) => {
      const newState = {
        ...state,
        alerts: [...state.alerts, alert],
      }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const dismissAlert = useCallback(
    (id: string) => {
      const newState = {
        ...state,
        alerts: state.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)),
      }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const getUnreadAlerts = useCallback(
    () => state.alerts.filter((a) => !a.read),
    [state.alerts]
  )

  const getCriticalAlerts = useCallback(
    () => state.alerts.filter((a) => a.severity === "critical" && !a.read),
    [state.alerts]
  )

  // Community alert actions
  const addCommunityAlert = useCallback(
    (alert: CommunityAlert) => {
      const newState = {
        ...state,
        communityAlerts: [...state.communityAlerts, alert],
      }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const removeCommunityAlert = useCallback(
    (id: string) => {
      const newState = {
        ...state,
        communityAlerts: state.communityAlerts.filter((a) => a.id !== id),
      }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const markCommunityAlertAsRead = useCallback(
    (id: string) => {
      const newState = {
        ...state,
        communityAlerts: state.communityAlerts.map((a) =>
          a.id === id ? { ...a, read: true } : a
        ),
      }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const getUnreadCommunityAlerts = useCallback(
    () => state.communityAlerts.filter((a) => !a.read),
    [state.communityAlerts]
  )

  // Achievement actions
  const unlockAchievement = useCallback(
    (id: string) => {
      const newState = {
        ...state,
        achievements: state.achievements.map((a) =>
          a.id === id && !a.unlockedAt
            ? { ...a, unlockedAt: new Date().toISOString() }
            : a
        ),
      }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const getUnlockedAchievements = useCallback(
    () => state.achievements.filter((a) => a.unlockedAt),
    [state.achievements]
  )

  // Preferences actions
  const updatePreferences = useCallback(
    (updates: Partial<UserPreferences>) => {
      const newPreferences = { ...state.preferences, ...updates }
      const newState = { ...state, preferences: newPreferences }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  const updateNotifications = useCallback(
    (settings: NotificationSettings) => {
      const newState = { ...state, notifications: settings }
      setState(newState)
      persistState(newState)
    },
    [state, persistState]
  )

  // Utility actions
  const calculateMonthlyAnalysis = useCallback(
    (month: string, year: number) => {
      const record = getConsumptionByMonth(month, year)
      if (!record || !state.household) return null

      return calculations.calculateMonthlyAnalysis(
        record.previousReading,
        record.currentReading,
        state.household.householdSize,
        state.household.hasPool,
        state.household.hasGarden
      )
    },
    [state.household, getConsumptionByMonth]
  )

  const exportData = useCallback(() => state, [state])

  const importData = useCallback(
    (importedState: WaterWiseAppState) => {
      const success = storageService.importAppState(importedState)
      if (success) {
        setState(importedState)
      }
      return success
    },
    []
  )

  const resetAppData = useCallback(() => {
    storageService.clearAll()
    setState(defaultAppState)
  }, [])

  const contextValue: WaterWiseContextType = {
    ...state,
    setHousehold,
    updateHousehold,
    addMeterReading,
    updateMeterReading,
    getMeterReadingById,
    getLatestMeterReading,
    addConsumptionRecord,
    updateConsumptionRecord,
    getConsumptionRecordById,
    getLatestConsumptionRecord,
    getConsumptionByMonth,
    addRecommendation,
    removeRecommendation,
    clearRecommendations,
    addAlert,
    dismissAlert,
    getUnreadAlerts,
    getCriticalAlerts,
    addCommunityAlert,
    removeCommunityAlert,
    markCommunityAlertAsRead,
    getUnreadCommunityAlerts,
    unlockAchievement,
    getUnlockedAchievements,
    updatePreferences,
    updateNotifications,
    calculateMonthlyAnalysis,
    exportData,
    importData,
    resetAppData,
  }

  return (
    <WaterWiseContext.Provider value={contextValue}>
      {children}
    </WaterWiseContext.Provider>
  )
}

/**
 * Hook to use WaterWise context
 */
export function useWaterWise(): WaterWiseContextType {
  const context = useContext(WaterWiseContext)
  if (!context) {
    throw new Error("useWaterWise must be used within WaterWiseProvider")
  }
  return context
}

export default WaterWiseContext
