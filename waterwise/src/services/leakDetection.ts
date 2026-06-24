/**
 * Leak Detection Service
 * Analyzes usage patterns to detect potential leaks
 */

import type { LeakDetectionResult } from "@/src/types/models"

export const leakDetection = {
  /**
   * Analyze current usage against average to detect potential leaks
   */
  analyzeUsage(
    currentUsage: number,
    averageUsage: number,
    previousUsage: number | null = null
  ): LeakDetectionResult {
    if (averageUsage === 0) {
      return {
        status: "normal",
        percentageAboveAverage: 0,
        confidence: 0,
        recommendation: "Insufficient data for leak analysis.",
      }
    }

    const percentAboveAverage = ((currentUsage - averageUsage) / averageUsage) * 100

    // Determine severity
    let status: "normal" | "moderate_spike" | "severe_spike" = "normal"
    let confidence = 0
    let recommendation = "Your usage is within normal range."

    if (percentAboveAverage >= 60) {
      status = "severe_spike"
      confidence = Math.min(95, 40 + percentAboveAverage / 10)
      recommendation = this.generateLeakRecommendation(currentUsage, averageUsage, "severe")
    } else if (percentAboveAverage >= 40) {
      status = "moderate_spike"
      confidence = Math.min(85, 30 + percentAboveAverage / 5)
      recommendation = this.generateLeakRecommendation(
        currentUsage,
        averageUsage,
        "moderate"
      )
    } else if (percentAboveAverage >= 20) {
      status = "moderate_spike"
      confidence = Math.min(75, 20 + percentAboveAverage / 2)
      recommendation = this.generateLeakRecommendation(
        currentUsage,
        averageUsage,
        "minor"
      )
    }

    // Boost confidence if previous month was also high
    if (previousUsage !== null && previousUsage > averageUsage) {
      confidence = Math.min(99, confidence + 15)
    }

    return {
      status,
      percentageAboveAverage: Math.round(percentAboveAverage * 10) / 10,
      confidence: Math.round(confidence),
      recommendation,
    }
  },

  /**
   * Generate specific recommendation based on spike severity
   */
  generateLeakRecommendation(
    current: number,
    average: number,
    severity: "minor" | "moderate" | "severe"
  ): string {
    const excessUsage = current - average
    const dailyExcess = excessUsage / 30

    const commonLeaks = [
      { name: "Running toilet", dailyWaste: 500 },
      { name: "Leaking tap", dailyWaste: 100 },
      { name: "Shower head leak", dailyWaste: 50 },
      { name: "Pipe leak", dailyWaste: 1000 },
      { name: "Pool leak", dailyWaste: 2000 },
    ]

    let potentialCauses: string[] = []
    for (const leak of commonLeaks) {
      if (dailyExcess >= leak.dailyWaste * 0.8) {
        potentialCauses.push(leak.name)
      }
    }

    let recommendation = ""

    switch (severity) {
      case "severe":
        recommendation = `⚠️ Severe Usage Spike: Your usage is ${Math.round((current / average) * 100)}% higher than average. `
        recommendation += `Excess: ${Math.round(dailyExcess)}L/day. `
        recommendation += "Possible causes: "
        if (potentialCauses.length > 0) {
          recommendation += potentialCauses.join(", ") + ". "
        }
        recommendation += "Check for leaks immediately."
        break

      case "moderate":
        recommendation = `⚠ Moderate Usage Spike: Your usage is ${Math.round((current / average) * 100)}% higher than average. `
        recommendation += `Excess: ${Math.round(dailyExcess)}L/day. `
        recommendation += "Possible causes: "
        if (potentialCauses.length > 0) {
          recommendation += potentialCauses.join(", ") + ". "
        } else {
          recommendation += "pool refill or garden watering. "
        }
        recommendation += "Investigate within a week."
        break

      case "minor":
        recommendation = `Your usage is ${Math.round((current / average) * 100)}% higher than average. `
        recommendation += `Excess: ${Math.round(dailyExcess)}L/day. `
        recommendation += "This could be normal variation or minor usage changes."
        break
    }

    return recommendation
  },

  /**
   * Get detection tips for user
   */
  getDetectionTips(): string[] {
    return [
      "Check all toilet tanks for slow leaks (add food coloring - if color appears in bowl without flushing, there's a leak)",
      "Look under sinks and around pipe connections for wet spots",
      "Listen for running water when no taps are open",
      "Check your water meter - it should stop changing when all taps are off",
      "Look for unusually green patches in lawn - could indicate underground leak",
      "Check pool water level daily - it should only drop ~2cm per week due to evaporation",
    ]
  },

  /**
   * Categorize usage level
   */
  categorizeUsage(current: number, average: number): string {
    const ratio = current / average

    if (ratio < 0.8) return "Below Average"
    if (ratio < 1.0) return "Slightly Below Average"
    if (ratio < 1.2) return "Normal"
    if (ratio < 1.4) return "Above Average"
    if (ratio < 1.6) return "High"
    return "Very High"
  },

  /**
   * Calculate water waste cost
   */
  calculateWasteCost(excessUsage: number, costPerLitre: number = 0.02479): number {
    return Math.round(excessUsage * costPerLitre * 100) / 100
  },

  /**
   * Get historical trend for leak analysis
   */
  analyzeTrend(
    usageHistory: number[]
  ): {
    trend: "stable" | "increasing" | "decreasing"
    slope: number
    isAnomalous: boolean
  } {
    if (usageHistory.length < 2) {
      return { trend: "stable", slope: 0, isAnomalous: false }
    }

    // Calculate trend using simple linear regression
    const n = usageHistory.length
    const meanX = (n - 1) / 2
    const meanY = usageHistory.reduce((a, b) => a + b, 0) / n

    let sumXY = 0
    let sumX2 = 0

    for (let i = 0; i < n; i++) {
      const x = i - meanX
      const y = usageHistory[i] - meanY
      sumXY += x * y
      sumX2 += x * x
    }

    const slope = sumX2 === 0 ? 0 : sumXY / sumX2
    const avgUsage = meanY

    let trend: "stable" | "increasing" | "decreasing" = "stable"
    if (slope > avgUsage * 0.05) {
      trend = "increasing"
    } else if (slope < -avgUsage * 0.05) {
      trend = "decreasing"
    }

    // Check if latest value is anomalous
    const latest = usageHistory[usageHistory.length - 1]
    const stdDev = Math.sqrt(
      usageHistory.reduce((sum, val) => sum + Math.pow(val - avgUsage, 2), 0) / n
    )
    const isAnomalous = latest > avgUsage + 2 * stdDev

    return { trend, slope: Math.round(slope * 10) / 10, isAnomalous }
  },
}
