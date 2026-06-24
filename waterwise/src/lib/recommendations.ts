import type { HouseholdPreferences, Recommendation } from "./types"
import { getRecommendedMonthlyUsage } from "./water-utils"

export function generateRecommendations(
  prefs: HouseholdPreferences,
  currentUsage: number
): Recommendation[] {
  const recommended = getRecommendedMonthlyUsage(prefs)
  const diffPct = Math.round(((currentUsage - recommended) / recommended) * 100)
  const recs: Recommendation[] = []

  if (diffPct > 10) {
    recs.push({
      id: "usage-high",
      title: "Above expected usage",
      description: `Your household of ${prefs.householdSize} is consuming ${diffPct}% more water than expected.`,
      priority: "high",
    })
  } else if (diffPct <= -5) {
    recs.push({
      id: "usage-good",
      title: "Great water efficiency",
      description: `Your household is using ${Math.abs(diffPct)}% less water than similar households.`,
      priority: "low",
    })
  }

  if (prefs.garden) {
    recs.push({
      id: "garden",
      title: "Garden watering tip",
      description: "Consider watering gardens before sunrise to reduce evaporation by up to 30%.",
      priority: "medium",
    })
  }

  if (prefs.pool) {
    recs.push({
      id: "pool",
      title: "Pool maintenance",
      description: "Use a pool cover to prevent up to 11 000 litres of evaporation per month.",
      priority: "medium",
    })
  }

  recs.push({
    id: "tap",
    title: "Fix dripping taps",
    description: "Fixing a dripping tap could save approximately 30 litres per day.",
    priority: "high",
  })

  recs.push({
    id: "shower",
    title: "Shorter showers",
    description: "Reducing shower time by 2 minutes can save up to 40 litres per person daily.",
    priority: "medium",
  })

  if (prefs.pets > 0) {
    recs.push({
      id: "pets",
      title: "Pet water bowls",
      description: "Reuse leftover pet water for plants instead of pouring it down the drain.",
      priority: "low",
    })
  }

  return recs
}
