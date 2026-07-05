import type { AppSettings, MeterReading, HouseholdPreferences } from "./types"

const SA_WATER_RATE = 0.0248 // ~R25 per 1000L average municipal rate

export function formatLitres(value: number): string {
  return `${value.toLocaleString("en-ZA").replace(/,/g, " ")} L`
}

export function formatCurrency(value: number): string {
  return `R${Math.round(value).toLocaleString("en-ZA")}`
}

export function calculateCost(usageLitres: number): number {
  return usageLitres * SA_WATER_RATE
}

export function getEfficiencyLevel(usage: number, recommended: number): {
  level: "Excellent" | "Good" | "Average" | "High Usage"
  color: string
} {
  const ratio = usage / recommended
  if (ratio <= 0.85) return { level: "Excellent", color: "text-emerald-600 dark:text-emerald-400" }
  if (ratio <= 1.0) return { level: "Good", color: "text-green-600 dark:text-green-400" }
  if (ratio <= 1.2) return { level: "Average", color: "text-amber-600 dark:text-amber-400" }
  return { level: "High Usage", color: "text-red-600 dark:text-red-400" }
}

export function getRecommendedMonthlyUsage(prefs: HouseholdPreferences): number {
  const basePerPerson = 6500
  let total = prefs.householdSize * basePerPerson
  if (prefs.pool) total += 8000
  if (prefs.garden) total += 5000
  if (prefs.pets > 0) total += prefs.pets * 500
  return total
}

export function getLatestReading(readings: MeterReading[]): MeterReading | null {
  if (readings.length === 0) return null
  return [...readings].sort(
    (a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime()
  )[0]
}

export function getMonthlyComparison(readings: MeterReading[]): {
  diff: number
  improved: boolean
} {
  const sorted = [...readings].sort(
    (a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime()
  )
  if (sorted.length < 2) return { diff: 2300, improved: true }
  const diff = sorted[1].usage - sorted[0].usage
  return { diff: Math.abs(diff), improved: diff > 0 }
}

export function getYearlyWaterSaved(readings: MeterReading[]): number {
  const thisYear = new Date().getFullYear()
  const yearReadings = readings.filter((r) => r.year === thisYear)
  const baseline = 20000
  return yearReadings.reduce((acc, r) => acc + Math.max(0, baseline - r.usage), 0) || 45000
}

export function showersEquivalent(litres: number): number {
  return Math.round(litres / 150)
}

export function getChartData(readings: MeterReading[]) {
  return [...readings]
    .sort((a, b) => {
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
      return months.indexOf(a.month) - months.indexOf(b.month)
    })
    .slice(-6)
    .map((r) => ({
      month: r.month,
      usage: r.usage,
      cost: r.cost,
    }))
}

export function analyzeConsumption(readings: MeterReading[], settings: AppSettings) {
  const sorted = [...readings].sort(
    (a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime()
  )
  const current = sorted[0]
  const previous = sorted[1]
  if (!current || !previous) {
    return {
      summary: "Your consumption is stable this month.",
      causes: ["Seasonal usage patterns", "Regular household activity"],
    }
  }
  const increased = current.usage > previous.usage
  const month = current.month
  const causes: string[] = []
  if (settings.household.garden) causes.push("Garden watering")
  if (settings.household.pool) causes.push("Pool top-ups")
  causes.push("Seasonal usage")
  return {
    summary: increased
      ? `Your consumption increased in ${month}.`
      : `Your consumption decreased in ${month}. Great work!`,
    causes,
  }
}

export function estimateSavings(settings: AppSettings, currentUsage: number): number {
  const recommended = getRecommendedMonthlyUsage(settings.household)
  const excess = Math.max(0, currentUsage - recommended)
  return calculateCost(excess * 0.3)
}
