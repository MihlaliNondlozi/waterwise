/**
 * Seed Data Service
 * Generates realistic mock historical data for Jan-May 2026
 */

import type { MeterReading, ConsumptionRecord } from "@/src/types/models"

/**
 * Realistic meter readings trajectory for Jan-May 2026
 * Simulates a household with pool and garden (typical SA suburban home)
 */
const generateMeterReadingsJanMay = (): MeterReading[] => {
  const readings: MeterReading[] = [
    {
      id: "reading_jan_2026",
      meterValue: 126730,
      capturedAt: "2026-01-28T10:00:00Z",
      status: "verified",
    },
    {
      id: "reading_feb_2026",
      meterValue: 138230,
      capturedAt: "2026-02-27T10:00:00Z",
      status: "verified",
    },
    {
      id: "reading_mar_2026",
      meterValue: 148730,
      capturedAt: "2026-03-29T10:00:00Z",
      status: "verified",
    },
    {
      id: "reading_apr_2026",
      meterValue: 161730,
      capturedAt: "2026-04-28T10:00:00Z",
      status: "verified",
    },
    {
      id: "reading_may_2026",
      meterValue: 174230,
      capturedAt: "2026-05-29T10:00:00Z",
      status: "verified",
    },
  ]

  return readings
}

/**
 * Generate consumption records from meter readings
 * Automatically calculates usage, costs, and trends
 */
const generateConsumptionRecords = (
  meterReadings: MeterReading[]
): ConsumptionRecord[] => {
  const records: ConsumptionRecord[] = []

  // Cost per 1000 litres (typical South African tariff ~R25-30)
  const costPerLitre = 0.02479 // R24.79 per 1000L

  // December 2025 starting reading (for Jan calculation)
  const decemberReading = 115230

  const months = ["Jan", "Feb", "Mar", "Apr", "May"]

  for (let i = 0; i < meterReadings.length; i++) {
    const previousReading = i === 0 ? decemberReading : meterReadings[i - 1].meterValue
    const currentReading = meterReadings[i].meterValue
    const usage = currentReading - previousReading

    // Calculate average daily usage
    const daysInMonth = i === 1 ? 28 : 31 // Feb has 28 days in 2026
    const averageDaily = Math.round(usage / daysInMonth)

    // Determine trend
    let trend: "increasing" | "stable" | "decreasing" = "stable"
    if (i > 0) {
      const previousUsage = records[i - 1].usage
      const percentChange = ((usage - previousUsage) / previousUsage) * 100
      if (percentChange > 10) trend = "increasing"
      else if (percentChange < -10) trend = "decreasing"
      else trend = "stable"
    }

    const cost = Math.round(usage * costPerLitre * 100) / 100

    records.push({
      id: `consumption_${months[i].toLowerCase()}_2026`,
      month: months[i],
      year: 2026,
      previousReading,
      currentReading,
      usage,
      cost,
      averageDaily,
      trend,
      recordedAt: meterReadings[i].capturedAt,
    })
  }

  return records
}

/**
 * Initialize seed data on first app load
 * Should only run if no existing data is detected
 */
export const seedData = {
  /**
   * Get seeded meter readings for Jan-May 2026
   */
  getMeterReadings(): MeterReading[] {
    return generateMeterReadingsJanMay()
  },

  /**
   * Get calculated consumption records for Jan-May 2026
   */
  getConsumptionRecords(): ConsumptionRecord[] {
    const readings = generateMeterReadingsJanMay()
    return generateConsumptionRecords(readings)
  },

  /**
   * Get combined seed data (readings + consumption)
   */
  getSeedData(): {
    readings: MeterReading[]
    consumption: ConsumptionRecord[]
  } {
    const readings = generateMeterReadingsJanMay()
    const consumption = generateConsumptionRecords(readings)

    return { readings, consumption }
  },

  /**
   * Simulate a June reading with increased usage (summer/pool season)
   * Only use this when testing
   */
  getJuneReading(): { reading: MeterReading; consumption: ConsumptionRecord } {
    const mayReading = 174230
    const juneReading = 192730 // 18,500L usage (summer increase)

    const meterReading: MeterReading = {
      id: "reading_jun_2026",
      meterValue: juneReading,
      capturedAt: "2026-06-17T10:00:00Z",
      status: "verified",
    }

    const usage = juneReading - mayReading
    const costPerLitre = 0.02479
    const cost = Math.round(usage * costPerLitre * 100) / 100
    const averageDaily = Math.round(usage / 30)

    const consumptionRecord: ConsumptionRecord = {
      id: "consumption_jun_2026",
      month: "Jun",
      year: 2026,
      previousReading: mayReading,
      currentReading: juneReading,
      usage,
      cost,
      averageDaily,
      trend: "increasing",
      recordedAt: meterReading.capturedAt,
    }

    return { reading: meterReading, consumption: consumptionRecord }
  },

  /**
   * Check if seed data should be applied
   * (when no readings exist and date is before June)
   */
  shouldSeedData(existingReadings: MeterReading[]): boolean {
    if (existingReadings.length > 0) return false

    // Only seed if we're in June or later, or if explicitly needed
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth() + 1

    // Seed data is for historical context (Jan-May 2026)
    // After June, users provide actual data
    return year === 2026 && month <= 6
  },
}
