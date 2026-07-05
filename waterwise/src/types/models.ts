/**
 * WaterWise Core Data Models
 * Centralized type definitions for the application
 */

export type EfficiencyLevel = "Excellent" | "Good" | "Average" | "High Usage"
export type AlertSeverity = "info" | "warning" | "critical"
export type ReadingStatus = "pending" | "submitted" | "verified"

/**
 * Household Profile
 * Captures household characteristics for recommendation calculations
 */
export interface HouseholdProfile {
  id: string
  householdSize: number
  hasPool: boolean
  hasGarden: boolean
  petCount: number
  irrigationSystem: boolean
  createdAt: string
  updatedAt: string
}

/**
 * Meter Reading
 * Raw meter data captured by user
 */
export interface MeterReading {
  id: string
  meterValue: number
  capturedAt: string
  imageUrl?: string // For OCR photo history
  ocrConfidence?: number
  status: ReadingStatus
  notes?: string
}

/**
 * Consumption Record
 * Calculated monthly consumption with costs
 */
export interface ConsumptionRecord {
  id: string
  month: string
  year: number
  previousReading: number
  currentReading: number
  usage: number // litres
  cost: number // ZAR
  averageDaily: number // litres/day
  trend: "increasing" | "stable" | "decreasing"
  recordedAt: string
}

/**
 * Water Recommendation
 * AI-generated efficiency recommendation
 */
export interface WaterRecommendation {
  id: string
  title: string
  description: string
  potentialSavings: number // ZAR/month
  priority: "high" | "medium" | "low"
  category: "behavior" | "infrastructure" | "detection"
  createdAt: string
}

/**
 * Water Alert
 * System alerts for usage anomalies, leaks, etc.
 */
export interface WaterAlert {
  id: string
  type: "leak" | "spike" | "threshold" | "maintenance" | "community"
  severity: AlertSeverity
  title: string
  message: string
  data?: Record<string, unknown>
  read: boolean
  createdAt: string
}

/**
 * Achievement
 * Gamification: user milestones
 */
export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  unlockedAt?: string
  progress?: number
}

/**
 * Notification Settings
 * User preferences for reminders and notifications
 */
export interface NotificationSettings {
  enabled: boolean
  reminderTime: string // HH:mm format
  leakAlerts: boolean
  communityNotices: boolean
  monthlyReport: boolean
}

/**
 * User Preferences
 * Theme and UI settings
 */
export interface UserPreferences {
  theme: "light" | "dark" | "system"
  language: string
  currency: string
}

/**
 * Community Alert
 * Municipal notices and announcements
 */
export interface CommunityAlert {
  id: string
  title: string
  message: string
  date: string
  expiresAt?: string
  type: "maintenance" | "restriction" | "outage" | "emergency"
  municipality: string
  severity: AlertSeverity
  read: boolean
}

/**
 * Water Assistance Provider
 * Local plumber and emergency service metadata
 */
export interface WaterAssistanceProvider {
  id: string
  name: string
  phone: string
  email: string
  distance: string
  specialization: string[]
  rating: number
  availability: "Available" | "Limited" | "Offline"
  status: string
  website?: string
  coordinates: {
    latitude: number
    longitude: number
  }
}

/**
 * Plumber Reference
 * Local plumber/contractor information
 */
export interface Plumber {
  id: string
  name: string
  phone: string
  email: string
  distance: string
  specialization: string[]
  rating?: number
}

/**
 * Complete Application State
 * All data stored in WaterWiseContext
 */
export interface WaterWiseAppState {
  // User data
  household: HouseholdProfile | null
  preferences: UserPreferences

  // Readings and consumption
  meterReadings: MeterReading[]
  consumptionRecords: ConsumptionRecord[]

  // Recommendations and alerts
  recommendations: WaterRecommendation[]
  alerts: WaterAlert[]

  // Community and gamification
  communityAlerts: CommunityAlert[]
  achievements: Achievement[]

  // Notifications
  notifications: NotificationSettings

  // UI State
  isLoading: boolean
  error: string | null
}

/**
 * OCR Result
 * Output from water meter OCR processing
 */
export interface OCRResult {
  reading: string
  confidence: number // 0-100
  rawText: string
  processingTime: number // ms
}

/**
 * Leak Detection Result
 * Output from leak detection analysis
 */
export interface LeakDetectionResult {
  status: "normal" | "moderate_spike" | "severe_spike"
  percentageAboveAverage: number
  confidence: number
  recommendation: string
}

/**
 * Calculation Results
 * Used across consumption and analysis
 */
export interface CalculationResult {
  monthlyUsage: number
  estimatedCost: number
  averageDaily: number
  trend: "increasing" | "stable" | "decreasing"
  efficiencyScore: EfficiencyLevel
}
