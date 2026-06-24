/**
 * Calculations Service
 * Core business logic for water consumption analysis
 */

import type { CalculationResult, EfficiencyLevel, LeakDetectionResult } from "@/src/types/models"

const COST_PER_LITRE = 0.02479 // R24.79 per 1000L (typical SA tariff)

export const calculations = {
  /**
   * Calculate water consumption (difference between readings)
   */
  calculateConsumption(previousReading: number, currentReading: number): number {
    return Math.max(0, currentReading - previousReading)
  },

  /**
   * Estimate monthly water bill based on usage
   */
  calculateCost(usageLitres: number): number {
    return Math.round(usageLitres * COST_PER_LITRE * 100) / 100
  },

  /**
   * Calculate average daily consumption
   */
  calculateAverageDaily(usageLitres: number, daysInMonth: number = 30): number {
    return Math.round(usageLitres / daysInMonth)
  },

  /**
   * Determine consumption trend
   */
  calculateTrend(
    currentUsage: number,
    previousUsage: number
  ): "increasing" | "stable" | "decreasing" {
    if (previousUsage === 0) return "stable"

    const percentChange = ((currentUsage - previousUsage) / previousUsage) * 100

    if (percentChange > 10) return "increasing"
    if (percentChange < -10) return "decreasing"
    return "stable"
  },

  /**
   * Calculate efficiency score based on household characteristics
   */
  calculateEfficiencyScore(
    monthlyUsage: number,
    householdSize: number,
    hasPool: boolean,
    hasGarden: boolean
  ): EfficiencyLevel {
    // Base usage expectations per person per month
    const basePerPerson = 6000 // 6000L/person/month (6kL - 10kL typical)

    // Adjust for features
    let expectedUsage = basePerPerson * householdSize
    if (hasPool) expectedUsage += 4000 // Pool adds ~4000L/month
    if (hasGarden) expectedUsage += 3000 // Garden irrigation adds ~3000L/month

    const percentOfExpected = (monthlyUsage / expectedUsage) * 100

    if (percentOfExpected <= 80) return "Excellent"
    if (percentOfExpected <= 100) return "Good"
    if (percentOfExpected <= 120) return "Average"
    return "High Usage"
  },

  /**
   * Get expected usage range for household
   */
  getExpectedUsageRange(
    householdSize: number,
    hasPool: boolean,
    hasGarden: boolean
  ): { min: number; max: number } {
    let min = householdSize * 6000
    let max = householdSize * 10000

    if (hasPool) {
      min += 2000
      max += 6000
    }
    if (hasGarden) {
      min += 2000
      max += 5000
    }

    return { min, max }
  },

  /**
   * Complete calculation result for monthly analysis
   */
  calculateMonthlyAnalysis(
    previousReading: number,
    currentReading: number,
    householdSize: number,
    hasPool: boolean,
    hasGarden: boolean,
    previousMonthUsage: number | null = null
  ): CalculationResult {
    const monthlyUsage = this.calculateConsumption(previousReading, currentReading)
    const estimatedCost = this.calculateCost(monthlyUsage)
    const averageDaily = this.calculateAverageDaily(monthlyUsage)

    const trend =
      previousMonthUsage !== null
        ? this.calculateTrend(monthlyUsage, previousMonthUsage)
        : "stable"

    const efficiencyScore = this.calculateEfficiencyScore(
      monthlyUsage,
      householdSize,
      hasPool,
      hasGarden
    )

    return {
      monthlyUsage,
      estimatedCost,
      averageDaily,
      trend,
      efficiencyScore,
    }
  },

  /**
   * Calculate average usage from multiple months
   */
  calculateAverageUsage(usageValues: number[]): number {
    if (usageValues.length === 0) return 0
    const sum = usageValues.reduce((a, b) => a + b, 0)
    return Math.round(sum / usageValues.length)
  },

  /**
   * Estimate total cost for a period
   */
  calculatePeriodCost(usageValues: number[]): number {
    const totalUsage = usageValues.reduce((a, b) => a + b, 0)
    return this.calculateCost(totalUsage)
  },

  /**
   * Format cost for display
   */
  formatCost(cost: number): string {
    return `R${cost.toFixed(2)}`
  },

  /**
   * Format usage for display (with units)
   */
  formatUsage(litres: number): string {
    if (litres >= 1000) {
      return `${(litres / 1000).toFixed(1)}kL`
    }
    return `${Math.round(litres)}L`
  },

  /**
   * Compare usage to monthly average
   */
  compareToAverage(
    currentUsage: number,
    averageUsage: number
  ): {
    difference: number
    percentDifference: number
    message: string
  } {
    const difference = currentUsage - averageUsage
    const percentDifference =
      averageUsage > 0 ? (difference / averageUsage) * 100 : 0

    let message = "Your usage is average"
    if (percentDifference > 20) {
      message = `Your usage is ${Math.round(percentDifference)}% higher than usual`
    } else if (percentDifference < -20) {
      message = `Your usage is ${Math.round(Math.abs(percentDifference))}% lower than usual`
    }

    return {
      difference,
      percentDifference: Math.round(percentDifference * 10) / 10,
      message,
    }
  },

  /**
   * Predict next month's usage based on trend
   */
  predictNextMonthUsage(
    currentUsage: number,
    trend: "increasing" | "stable" | "decreasing"
  ): number {
    switch (trend) {
      case "increasing":
        // Assume trend continues, +5% to +15%
        return Math.round(currentUsage * 1.1)
      case "decreasing":
        // Assume trend continues, -5% to -15%
        return Math.round(currentUsage * 0.9)
      case "stable":
      default:
        return currentUsage
    }
  },

  /**
   * Calculate percentage change between two values
   */
  calculatePercentChange(current: number, previous: number): number {
    if (previous === 0) return 0
    return Math.round(((current - previous) / previous) * 100 * 10) / 10
  },
}
