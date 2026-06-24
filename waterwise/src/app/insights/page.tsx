"use client"

import PageHeader from "@/src/components/PageHeader"
import { useWaterWise } from "@/src/contexts/WaterWiseContext"
import { calculations } from "@/src/services/calculations"
import { recommendationEngine } from "@/src/services/recommendationEngine"
import { leakDetection } from "@/src/services/leakDetection"
import {
  UsageChart,
  CostChart,
  TrendChart,
  ComparisonChart,
} from "@/src/components/charts/WaterCharts"
import { Card, CardContent } from "@/components/ui/card"
import {
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  Target,
  Zap,
  BarChart3,
} from "lucide-react"

export default function InsightsPage() {
  const { consumptionRecords, household, preferences } = useWaterWise()

  if (!household || consumptionRecords.length === 0) {
    return (
      <div className="animate-fade-in">
        <PageHeader title="Insights" subtitle="Understand your water trends" />

        <div className="space-y-4 p-4">
          <Card className="border-yellow-300 bg-yellow-50 dark:border-yellow-700 dark:bg-yellow-900">
            <CardContent className="flex items-start gap-3 p-4">
              <AlertTriangle className="mt-0.5 h-6 w-6 flex-shrink-0 text-yellow-600 dark:text-yellow-400" />
              <div>
                <p className="font-semibold text-yellow-800 dark:text-yellow-200">
                  Insufficient Data
                </p>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Please capture at least one meter reading to view insights.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const sorted = [...consumptionRecords].sort(
    (a, b) =>
      new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
  )
  const latest = sorted[0]
  const previous = sorted[1] || null

  // Calculate statistics
  const averageUsage = calculations.calculateAverageUsage(
    consumptionRecords.map((r) => r.usage)
  )
  const totalCost = calculations.calculatePeriodCost(
    consumptionRecords.map((r) => r.usage)
  )

  // Leak analysis
  const leakAnalysis = leakDetection.analyzeUsage(
    latest.usage,
    averageUsage,
    previous?.usage || null
  )

  // Generate recommendations
  const recommendations =
    household && consumptionRecords.length > 0
      ? recommendationEngine.analyzeAndRecommend(
          {
            householdSize: household.householdSize,
            hasPool: household.hasPool,
            hasGarden: household.hasGarden,
            petCount: household.petCount,
            hasIrrigation: false,
          },
          {
            monthlyUsage: latest.usage,
            averageMonthlyUsage: averageUsage,
            trend: latest.trend,
            efficiencyScore: calculations.calculateEfficiencyScore(
              latest.usage,
              household.householdSize,
              household.hasPool,
              household.hasGarden
            ),
          }
        )
      : []

  const topRecommendations = recommendationEngine.getTopRecommendations(
    recommendations,
    3
  )
  const potentialSavings =
    recommendationEngine.calculateTotalSavings(topRecommendations)

  // Format numbers
  const formatCost = (cost: number) => `R${cost.toFixed(2)}`
  const formatUsage = (litres: number) =>
    `${(litres / 1000).toFixed(1)}${preferences.currency === "ZAR" ? " kL" : " kL"}`

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Insights"
        subtitle="Track trends, detect leaks, save water"
      />

      <div className="space-y-4 p-4">
        {/* Key Statistics */}
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Current Month
                  </p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {formatUsage(latest.usage)}
                  </p>
                </div>
                <BarChart3 className="h-6 w-6 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Average
                  </p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {formatUsage(averageUsage)}
                  </p>
                </div>
                <Target className="h-6 w-6 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Total Cost
                  </p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {formatCost(totalCost)}
                  </p>
                </div>
                <Zap className="h-6 w-6 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Potential Savings
                  </p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {formatCost(potentialSavings)}
                  </p>
                </div>
                <Lightbulb className="h-6 w-6 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Trend Alert */}
        {latest.trend === "increasing" && (
          <Card className="border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-900">
            <CardContent className="flex items-start gap-3 p-3">
              <TrendingUp className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600 dark:text-red-400" />
              <div>
                <p className="font-semibold text-red-800 dark:text-red-200">
                  Usage Increasing
                </p>
                <p className="text-sm text-red-700 dark:text-red-300">
                  Your usage is trending upward. Consider reviewing recommendations.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Leak Detection Alert */}
        {leakAnalysis.status !== "normal" && (
          <Card
            className={
              leakAnalysis.status === "severe_spike"
                ? "border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-900"
                : "border-yellow-300 bg-yellow-50 dark:border-yellow-700 dark:bg-yellow-900"
            }
          >
            <CardContent className="flex items-start gap-3 p-3">
              <AlertTriangle
                className={`mt-0.5 h-5 w-5 flex-shrink-0 ${
                  leakAnalysis.status === "severe_spike"
                    ? "text-red-600 dark:text-red-400"
                    : "text-yellow-600 dark:text-yellow-400"
                }`}
              />
              <div>
                <p
                  className={`font-semibold ${
                    leakAnalysis.status === "severe_spike"
                      ? "text-red-800 dark:text-red-200"
                      : "text-yellow-800 dark:text-yellow-200"
                  }`}
                >
                  {leakAnalysis.status === "severe_spike"
                    ? "Potential Leak Detected"
                    : "Usage Spike Detected"}
                </p>
                <p
                  className={`text-sm ${
                    leakAnalysis.status === "severe_spike"
                      ? "text-red-700 dark:text-red-300"
                      : "text-yellow-700 dark:text-yellow-300"
                  }`}
                >
                  {leakAnalysis.recommendation}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Confidence: {leakAnalysis.confidence}%
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Charts */}
        <UsageChart data={consumptionRecords} />
        <CostChart data={consumptionRecords} />

        {consumptionRecords.length >= 2 && (
          <>
            <TrendChart data={consumptionRecords} />
            {previous && <ComparisonChart current={latest} previous={previous} />}
          </>
        )}

        {/* Top Recommendations */}
        {topRecommendations.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Top Recommendations
            </h3>
            {topRecommendations.map((rec) => (
              <Card key={rec.id}>
                <CardContent className="p-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {rec.title}
                      </p>
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {rec.description}
                      </p>
                    </div>
                    <div className="ml-3 flex-shrink-0">
                      <span className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        {formatCost(rec.potentialSavings)}/mo
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Efficiency Explanation */}
        {household && (
          <Card className="border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-900">
            <CardContent className="p-4">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                {recommendationEngine.generateEfficiencyExplanation(
                  {
                    householdSize: household.householdSize,
                    hasPool: household.hasPool,
                    hasGarden: household.hasGarden,
                    petCount: household.petCount,
                    hasIrrigation: false,
                  },
                  {
                    monthlyUsage: latest.usage,
                    averageMonthlyUsage: averageUsage,
                    trend: latest.trend,
                    efficiencyScore: calculations.calculateEfficiencyScore(
                      latest.usage,
                      household.householdSize,
                      household.hasPool,
                      household.hasGarden
                    ),
                  }
                )}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
