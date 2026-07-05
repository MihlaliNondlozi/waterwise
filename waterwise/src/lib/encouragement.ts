import type { EncouragementMessage, MeterReading } from "./types"
import { getRecommendedMonthlyUsage } from "./water-utils"
import type { HouseholdPreferences } from "./types"

export function getEncouragementMessage(
  readings: MeterReading[],
  prefs: HouseholdPreferences
): EncouragementMessage {
  const sorted = [...readings].sort(
    (a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime()
  )
  const current = sorted[0]
  const previous = sorted[1]
  const recommended = getRecommendedMonthlyUsage(prefs)

  if (!current) {
    return {
      title: "Welcome to WaterWise!",
      message: "Capture your first meter reading to start tracking your water usage.",
      tone: "neutral",
    }
  }

  if (current.usage <= recommended * 0.85) {
    return {
      title: "Excellent work!",
      message: "Your household is using less water than similar households.",
      tone: "positive",
    }
  }

  if (previous && current.usage < previous.usage) {
    const pct = Math.round(((previous.usage - current.usage) / previous.usage) * 100)
    return {
      title: "Great improvement!",
      message: `You reduced consumption by ${pct}% compared to last month.`,
      tone: "positive",
    }
  }

  if (current.usage > recommended * 1.2) {
    return {
      title: "Let's improve next month",
      message: prefs.garden
        ? "Try reducing outdoor watering and check for leaks."
        : "Try shorter showers and fix any dripping taps.",
      tone: "warning",
    }
  }

  return {
    title: "Keep it up!",
    message: "Your water usage is within a healthy range for your household.",
    tone: "neutral",
  }
}
