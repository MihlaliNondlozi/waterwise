"use client"

import { useState } from "react"
import PageHeader from "@/src/components/PageHeader"
import { OCRCaptureComponent } from "@/src/components/OCRCaptureComponent"
import { useWaterWise } from "@/src/contexts/WaterWiseContext"
import { calculations } from "@/src/services/calculations"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle2, AlertCircle } from "lucide-react"

export default function CapturePage() {
  const { meterReadings, household, addMeterReading, addConsumptionRecord, addAlert } =
    useWaterWise()
  const [showSuccess, setShowSuccess] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")

  const handleReadingConfirmed = (
    reading: string,
    imageUrl?: string,
    confidence?: number
  ) => {
    if (!household) {
      setSuccessMessage("Please complete onboarding first")
      return
    }

    try {
      const meterValue = parseInt(reading, 10)
      const now = new Date()

      // Create meter reading
      const meterReading = {
        id: `reading_${now.getTime()}`,
        meterValue,
        capturedAt: now.toISOString(),
        imageUrl,
        ocrConfidence: confidence,
        status: "submitted" as const,
        notes: `Captured via OCR ${confidence ? `(${confidence}% confidence)` : ""}`,
      }

      addMeterReading(meterReading)

      // Calculate consumption if we have previous reading
      if (meterReadings.length > 0) {
        const latestReading = [...meterReadings].sort(
          (a, b) =>
            new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime()
        )[0]

        const usage = calculations.calculateConsumption(
          latestReading.meterValue,
          meterValue
        )
        const cost = calculations.calculateCost(usage)
        const averageDaily = calculations.calculateAverageDaily(usage)

        // Determine trend
        const previousConsumption = meterReadings.length > 1
          ? calculations.calculateConsumption(
              meterReadings[meterReadings.length - 1].meterValue,
              latestReading.meterValue
            )
          : usage

        const trend = calculations.calculateTrend(usage, previousConsumption)

        const month = now.toLocaleDateString("en-ZA", { month: "short" })
        const year = now.getFullYear()

        const consumptionRecord = {
          id: `consumption_${now.getTime()}`,
          month,
          year,
          previousReading: latestReading.meterValue,
          currentReading: meterValue,
          usage,
          cost,
          averageDaily,
          trend,
          recordedAt: now.toISOString(),
        }

        addConsumptionRecord(consumptionRecord)

        // Check for potential leak
        const averageUsage = calculations.calculateAverageUsage(
          meterReadings.map((r) => r.meterValue)
        )
        if (usage > averageUsage * 1.4) {
          addAlert({
            id: `alert_${now.getTime()}`,
            type: "spike",
            severity: "warning",
            title: "Unusual Spike in Usage",
            message: `Your reading shows ${Math.round(((usage - averageUsage) / averageUsage) * 100)}% higher usage than usual.`,
            read: false,
            createdAt: now.toISOString(),
          })
        }
      }

      setSuccessMessage(
        `Reading saved! ${meterReadings.length > 0 ? "Consumption calculated." : "Waiting for next reading to calculate consumption."}`
      )
      setShowSuccess(true)

      // Reset after 3 seconds
      setTimeout(() => {
        setShowSuccess(false)
      }, 3000)
    } catch (error) {
      setSuccessMessage(
        `Error: ${error instanceof Error ? error.message : "Failed to save reading"}`
      )
    }
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Capture Reading"
        subtitle="Upload or photograph your water meter"
      />

      <div className="space-y-4 p-4">
        {!showSuccess ? (
          <OCRCaptureComponent onReadingConfirmed={handleReadingConfirmed} />
        ) : (
          <Card className="border-green-300 bg-green-50 dark:border-green-700 dark:bg-green-900">
            <CardContent className="flex items-start gap-3 p-4">
              <CheckCircle2 className="mt-0.5 h-6 w-6 flex-shrink-0 text-green-600 dark:text-green-400" />
              <div>
                <p className="font-semibold text-green-800 dark:text-green-200">
                  Reading Saved Successfully
                </p>
                <p className="text-sm text-green-700 dark:text-green-300">
                  {successMessage}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {!household && (
          <Card className="border-yellow-300 bg-yellow-50 dark:border-yellow-700 dark:bg-yellow-900">
            <CardContent className="flex items-start gap-3 p-4">
              <AlertCircle className="mt-0.5 h-6 w-6 flex-shrink-0 text-yellow-600 dark:text-yellow-400" />
              <div>
                <p className="font-semibold text-yellow-800 dark:text-yellow-200">
                  Setup Required
                </p>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Please complete onboarding to start capturing readings.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
