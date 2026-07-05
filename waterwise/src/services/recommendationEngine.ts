/**
 * Recommendation Engine
 * Deterministic AI recommendations based on household characteristics and usage patterns
 */

import type { WaterRecommendation } from "@/src/types/models"

interface HouseholdStats {
  householdSize: number
  hasPool: boolean
  hasGarden: boolean
  petCount: number
  hasIrrigation: boolean
}

interface UsageAnalysis {
  monthlyUsage: number
  averageMonthlyUsage: number
  trend: "increasing" | "stable" | "decreasing"
  efficiencyScore: "Excellent" | "Good" | "Average" | "High Usage"
}

export const recommendationEngine = {
  /**
   * Calculate expected monthly usage based on household characteristics
   */
  estimateExpectedUsage(stats: HouseholdStats): { min: number; max: number } {
    // Base usage: 6000-10000L per person per month
    let min = stats.householdSize * 6000
    let max = stats.householdSize * 10000

    // Add for pool
    if (stats.hasPool) {
      min += 2000 // Pool evaporation, occasional refill
      max += 6000
    }

    // Add for garden
    if (stats.hasGarden) {
      min += 2000 // Basic watering
      max += 5000 // Intensive irrigation
    }

    // Add for pets
    min += stats.petCount * 200
    max += stats.petCount * 500

    return { min, max }
  },

  /**
   * Analyze usage and generate personalized recommendations
   */
  analyzeAndRecommend(
    stats: HouseholdStats,
    usage: UsageAnalysis
  ): WaterRecommendation[] {
    const recommendations: WaterRecommendation[] = []
    const expected = this.estimateExpectedUsage(stats)
    const percentOfExpected = (usage.monthlyUsage / ((expected.min + expected.max) / 2)) * 100

    // High usage recommendations
    if (usage.efficiencyScore === "High Usage") {
      recommendations.push({
        id: `rec_high_usage_${Date.now()}`,
        title: "Reduce High Usage",
        description: `Your usage is ${Math.round(percentOfExpected)}% of expected. Look for leaks or adjust irrigation schedules.`,
        potentialSavings: Math.round(usage.monthlyUsage * 0.15),
        priority: "high",
        category: "detection",
        createdAt: new Date().toISOString(),
      })
    }

    // Pool-specific recommendations
    if (stats.hasPool) {
      recommendations.push({
        id: `rec_pool_cover_${Date.now()}`,
        title: "Cover Your Pool",
        description:
          "Pool covers reduce evaporation by 95%. Save up to 4000L/month during summer.",
        potentialSavings: 300,
        priority: "high",
        category: "infrastructure",
        createdAt: new Date().toISOString(),
      })

      recommendations.push({
        id: `rec_pool_leak_${Date.now()}`,
        title: "Check Pool for Leaks",
        description:
          "A small pool leak can waste 5000L+ daily. Look for wet spots or declining water level.",
        potentialSavings: 500,
        priority: "high",
        category: "detection",
        createdAt: new Date().toISOString(),
      })
    }

    // Garden-specific recommendations
    if (stats.hasGarden) {
      recommendations.push({
        id: `rec_irrigation_schedule_${Date.now()}`,
        title: "Optimize Irrigation Schedule",
        description:
          "Water gardens early morning or late evening to reduce evaporation. Aim for 2-3 times per week.",
        potentialSavings: Math.round(expected.max * 0.2),
        priority: "medium",
        category: "behavior",
        createdAt: new Date().toISOString(),
      })

      recommendations.push({
        id: `rec_mulch_${Date.now()}`,
        title: "Use Mulch in Gardens",
        description:
          "Mulch reduces soil evaporation by 50%. Install 5-10cm layer to retain moisture.",
        potentialSavings: 200,
        priority: "medium",
        category: "infrastructure",
        createdAt: new Date().toISOString(),
      })

      recommendations.push({
        id: `rec_drought_resistant_${Date.now()}`,
        title: "Plant Drought-Resistant Species",
        description:
          "Replace water-hungry plants with native, drought-resistant alternatives.",
        potentialSavings: 300,
        priority: "low",
        category: "infrastructure",
        createdAt: new Date().toISOString(),
      })
    }

    // General household recommendations
    recommendations.push(
      {
        id: `rec_shower_duration_${Date.now()}`,
        title: "Reduce Shower Time",
        description:
          "A 5-minute shower uses ~100L. Cutting to 4 minutes saves 2500L+ monthly.",
        potentialSavings: 200,
        priority: stats.efficiencyScore === "High Usage" ? "high" : "medium",
        category: "behavior",
        createdAt: new Date().toISOString(),
      },
      {
        id: `rec_tap_aerators_${Date.now()}`,
        title: "Install Tap Aerators",
        description:
          "Aerators reduce water flow by 50% without reducing pressure. Cost ~R20-50 per tap.",
        potentialSavings: 150,
        priority: "medium",
        category: "infrastructure",
        createdAt: new Date().toISOString(),
      },
      {
        id: `rec_leak_check_${Date.now()}`,
        title: "Perform Monthly Leak Check",
        description:
          "Check toilets, taps, and pipes for leaks. A slow drip wastes 1000L+ monthly.",
        potentialSavings: 500,
        priority: usage.trend === "increasing" ? "high" : "medium",
        category: "detection",
        createdAt: new Date().toISOString(),
      },
      {
        id: `rec_low_flow_toilet_${Date.now()}`,
        title: "Install Low-Flow Toilets",
        description:
          "Reduce flush volume from 13L to 6L per flush. Saves 5000L+ monthly for family of 4.",
        potentialSavings: 400,
        priority: "high",
        category: "infrastructure",
        createdAt: new Date().toISOString(),
      },
      {
        id: `rec_washing_machine_${Date.now()}`,
        title: "Use Full Washing Machine Loads",
        description:
          "Only run washing machine with full loads. A full load uses similar water as partial.",
        potentialSavings: 300,
        priority: "medium",
        category: "behavior",
        createdAt: new Date().toISOString(),
      },
      {
        id: `rec_outdoor_watering_${Date.now()}`,
        title: "Water Plants Deeply but Less Often",
        description:
          "Water less frequently but for longer to encourage deep root growth. Reduces total usage.",
        potentialSavings: 200,
        priority: "medium",
        category: "behavior",
        createdAt: new Date().toISOString(),
      }
    )

    // Filter and sort by priority
    return recommendations
      .filter((rec) => !this.isDuplicate(rec))
      .sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 }
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      })
  },

  /**
   * Check for duplicate recommendations
   */
  isDuplicate(rec: WaterRecommendation): boolean {
    // Simple check - could be enhanced
    return false
  },

  /**
   * Calculate potential savings for a set of recommendations
   */
  calculateTotalSavings(recommendations: WaterRecommendation[]): number {
    return recommendations.reduce((sum, rec) => sum + rec.potentialSavings, 0)
  },

  /**
   * Get recommendations for a specific category
   */
  getRecommendationsByCategory(
    recommendations: WaterRecommendation[],
    category: "behavior" | "infrastructure" | "detection"
  ): WaterRecommendation[] {
    return recommendations.filter((rec) => rec.category === category)
  },

  /**
   * Get top N recommendations by priority
   */
  getTopRecommendations(
    recommendations: WaterRecommendation[],
    limit: number = 3
  ): WaterRecommendation[] {
    return recommendations.slice(0, limit)
  },

  /**
   * Generate explanation text for efficiency score
   */
  generateEfficiencyExplanation(
    stats: HouseholdStats,
    usage: UsageAnalysis
  ): string {
    const expected = this.estimateExpectedUsage(stats)
    const midpoint = (expected.min + expected.max) / 2
    const percent = Math.round((usage.monthlyUsage / midpoint) * 100)

    switch (usage.efficiencyScore) {
      case "Excellent":
        return `Your usage is ${percent}% of expected for a household your size. Excellent water conservation!`

      case "Good":
        return `Your usage is ${percent}% of expected. Good job! Small improvements could help further.`

      case "Average":
        return `Your usage is ${percent}% of expected. There's room for improvement.`

      case "High Usage":
        return `Your usage is ${percent}% of expected. Consider investigating potential leaks or adjusting usage patterns.`

      default:
        return `Your household uses about ${calculations.formatUsage(usage.monthlyUsage)} per month.`
    }
  },

  /**
   * Estimate cost savings from recommendations
   */
  estimateMonthlySavings(recommendations: WaterRecommendation[]): {
    conservative: number
    realistic: number
    optimistic: number
  } {
    const total = this.calculateTotalSavings(recommendations)

    return {
      conservative: Math.round(total * 0.3),
      realistic: Math.round(total * 0.6),
      optimistic: total,
    }
  },
}

// Import calculations for utility functions
import { calculations } from "./calculations"
