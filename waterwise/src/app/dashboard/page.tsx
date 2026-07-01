"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import MetricCard from "@/src/components/MetricCard"
import RecommendationCard from "@/src/components/RecommendationCard"
import { useWaterWise } from "@/src/contexts/WaterWiseContext"
import {
  formatLitres,
  formatCurrency,
  getEfficiencyLevel,
  getRecommendedMonthlyUsage,
  getLatestReading,
  getMonthlyComparison,
  getYearlyWaterSaved,
  showersEquivalent,
} from "@/src/lib/water-utils"
import { generateRecommendations } from "@/src/lib/recommendations"
import { getEncouragementMessage } from "@/src/lib/encouragement"
import PageHeader from "@/src/components/PageHeader"
import WaterWiseLogo from "@/src/components/WaterWiseLogo"
import { Leaf, TrendingDown, TrendingUp, Sparkles, Droplets } from "lucide-react"
import type { MeterReading } from "@/src/lib/types"

export default function Dashboard() {
  const [readings, setReadings] = useState<MeterReading[]>([])
  const [mounted, setMounted] = useState(false)
  // Call hook at top-level to comply with Rules of Hooks
  const { consumptionRecords, household: ctxHousehold } = useWaterWise()

  useEffect(() => {
    const mapped = consumptionRecords.map((r) => ({
      id: r.id,
      month: r.month,
      year: r.year,
      meterReading: r.currentReading,
      usage: r.usage,
      cost: r.cost,
      capturedAt: r.recordedAt,
    }))
    setReadings(mapped)
    setMounted(true)
  }, [consumptionRecords])

  if (!mounted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Droplets className="size-8 animate-pulse text-primary" />
      </div>
    )
  }

  // derive settings/household from context when possible
  const settings = { household: ctxHousehold ?? { householdSize: 3, pool: false, garden: false, pets: 0 } } as any
  const latest = getLatestReading(readings)
  const recommended = getRecommendedMonthlyUsage(settings.household)
  const usage = latest?.usage ?? 18500
  const cost = latest?.cost ?? 459
  const meterReading = latest?.meterReading ?? 192730
  const efficiency = getEfficiencyLevel(usage, recommended)
  const comparison = getMonthlyComparison(readings)
  const yearlySaved = getYearlyWaterSaved(readings)
  const encouragement = getEncouragementMessage(readings, settings.household)
  const recommendations = generateRecommendations(settings.household, usage).slice(0, 3)

  const toneStyles = {
    positive: "from-emerald-500/20 to-teal-500/10 border-emerald-500/30",
    neutral: "from-blue-500/20 to-cyan-500/10 border-blue-500/30",
    warning: "from-amber-500/20 to-orange-500/10 border-amber-500/30",
  }

  return (
    <div className="animate-fade-in">
      <PageHeader title="Dashboard" subtitle="Your water dashboard" showLogo={false} />
      <div className="flex justify-center border-b border-sky-100 bg-sky-50/50 py-4 dark:border-sky-900/30 dark:bg-sky-950/20">
        <WaterWiseLogo size="lg" />
      </div>

      <div className="space-y-4 p-4">
      <div className="grid grid-cols-2 gap-3">
        <MetricCard title="Current Reading" value={formatLitres(meterReading)} accent="blue" />
        <MetricCard title="This Month" value={formatLitres(usage)} accent="green" />
        <MetricCard title="Est. Cost" value={formatCurrency(cost)} />
        <Card className="glass animate-fade-in">
          <CardContent className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Efficiency</p>
            <p className={`mt-1 text-xl font-bold ${efficiency.color}`}>{efficiency.level}</p>
          </CardContent>
        </Card>
      </div>

      <Card className={`glass border bg-gradient-to-br ${toneStyles[encouragement.tone]}`}>
        <CardContent className="flex gap-3 p-4">
          <Sparkles className="size-5 shrink-0 text-primary" />
          <div>
            <p className="font-semibold">{encouragement.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{encouragement.message}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="glass animate-fade-in">
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            {comparison.improved ? (
              <TrendingDown className="size-5 text-emerald-600" />
            ) : (
              <TrendingUp className="size-5 text-amber-600" />
            )}
            <p className="font-semibold">Water Saving Progress</p>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {comparison.improved
              ? `You saved ${formatLitres(comparison.diff)} compared to last month.`
              : `You used ${formatLitres(comparison.diff)} more than last month.`}
          </p>
        </CardContent>
      </Card>

      <Card className="glass animate-fade-in">
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <Leaf className="size-5 text-accent" />
            <p className="font-semibold">Environmental Impact</p>
          </div>
          <p className="mt-3 text-2xl font-bold text-accent">{formatLitres(yearlySaved)}</p>
          <p className="text-sm text-muted-foreground">Water saved this year</p>
          <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
            <li>✓ {showersEquivalent(yearlySaved)} showers saved</li>
            <li>✓ Reduced municipal treatment demand</li>
            <li>✓ Lower environmental footprint</li>
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            Every litre saved reduces energy used for pumping and treatment across SA municipalities.
          </p>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 font-semibold text-black">Recommendations</h2>
        <div className="space-y-3">
          {recommendations.map((rec) => (
            <RecommendationCard key={rec.id} recommendation={rec} />
          ))}
        </div>
      </div>
      </div>
    </div>
  )
}
