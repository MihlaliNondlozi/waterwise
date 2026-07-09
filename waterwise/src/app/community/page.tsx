"use client"

import { useState, useEffect } from "react"
import PageHeader from "@/src/components/PageHeader"
import { useWaterWise } from "@/src/contexts/WaterWiseContext"
import { communitySeedData, getActiveAlerts, getCriticalAlerts } from "@/src/services/communitySeedData"
import { Card, CardContent } from "@/components/ui/card"
import dynamic from "next/dynamic"
import MapLoading from "@/src/components/community/MapLoading"

const NearbyServicesArea = dynamic(() => import("@/src/components/community/NearbyServicesArea"), { ssr: false, loading: () => <MapLoading /> })
import { AlertCircle, AlertTriangle, Info, Wrench, CheckCircle2, Filter } from "lucide-react"
import type { CommunityAlert } from "@/src/types/models"

type FilterType = "all" | "critical" | "maintenance" | "restriction" | "outage" | "info"

export default function CommunityPage() {
  const { communityAlerts, addCommunityAlert, markCommunityAlertAsRead, isLoading } =
    useWaterWise()
  const [filter, setFilter] = useState<FilterType>("all")
  const [mounted, setMounted] = useState(false)

  // Initialize community alerts on first load
  useEffect(() => {
    if (communityAlerts.length === 0 && !isLoading) {
      const seedAlerts = communitySeedData
      seedAlerts.forEach((alert) => {
        addCommunityAlert(alert)
      })
    }
    setMounted(true)
  }, [isLoading])

  if (!mounted) {
    return (
      <div className="animate-fade-in">
        <PageHeader
          title="Community"
          subtitle="Local water updates and announcements"
        />
        <div className="p-4">
          <p className="text-center text-gray-500 dark:text-gray-400">
            Loading...
          </p>
        </div>
      </div>
    )
  }

  // Filter alerts
  let filtered = communityAlerts
  if (filter === "critical") {
    filtered = filtered.filter((a) => a.severity === "critical")
  } else if (filter !== "all") {
    filtered = filtered.filter((a) => a.type === filter)
  }

  // Sort by date (newest first), with critical alerts first
  filtered = [...filtered].sort((a, b) => {
    if (a.severity === "critical" && b.severity !== "critical") return -1
    if (a.severity !== "critical" && b.severity === "critical") return 1
    return new Date(b.date).getTime() - new Date(a.date).getTime()
  })

  const critical = getCriticalAlerts()
  const active = getActiveAlerts()

  // Get icon for alert type
  const getAlertIcon = (type: CommunityAlert["type"]) => {
    switch (type) {
      case "maintenance":
        return <Wrench className="h-5 w-5" />
      case "restriction":
        return <AlertTriangle className="h-5 w-5" />
      case "outage":
        return <AlertCircle className="h-5 w-5" />
      case "emergency":
        return <AlertCircle className="h-5 w-5" />
      default:
        return <Info className="h-5 w-5" />
    }
  }

  // Get colors for alert severity
  const getSeverityColors = (severity: CommunityAlert["severity"]) => {
    switch (severity) {
      case "critical":
        return "border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-900"
      case "warning":
        return "border-yellow-300 bg-yellow-50 dark:border-yellow-700 dark:bg-yellow-900"
      default:
        return "border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-900"
    }
  }

  const getSeverityTextColors = (severity: CommunityAlert["severity"]) => {
    switch (severity) {
      case "critical":
        return "text-red-800 dark:text-red-200"
      case "warning":
        return "text-yellow-800 dark:text-yellow-200"
      default:
        return "text-blue-800 dark:text-blue-200"
    }
  }

  const getIconColor = (severity: CommunityAlert["severity"]) => {
    switch (severity) {
      case "critical":
        return "text-red-600 dark:text-red-400"
      case "warning":
        return "text-yellow-600 dark:text-yellow-400"
      default:
        return "text-blue-600 dark:text-blue-400"
    }
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Community"
        subtitle="Local water updates and announcements"
      />

      <div className="space-y-4 p-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-2">
          <Card>
            <CardContent className="p-3">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {active.length}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Active
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3">
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                  {critical.length}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Critical
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {communityAlerts.filter((a) => a.read).length}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Read
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { label: "All", value: "all" as FilterType },
              { label: "Critical", value: "critical" as FilterType },
              { label: "Outages", value: "outage" as FilterType },
              { label: "Maintenance", value: "maintenance" as FilterType },
              { label: "Restrictions", value: "restriction" as FilterType },
              { label: "Info", value: "info" as FilterType },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                filter === option.value
                  ? "bg-blue-600 text-white dark:bg-blue-700"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {/* Critical Alert Banner */}
        {critical.length > 0 && (
          <Card className="border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-900">
            <CardContent className="flex items-start gap-3 p-4">
              <AlertCircle className="mt-0.5 h-6 w-6 flex-shrink-0 text-red-600 dark:text-red-400" />
              <div>
                <p className="font-semibold text-red-800 dark:text-red-200">
                  {critical.length} Critical Alert
                  {critical.length !== 1 ? "s" : ""}
                </p>
                <p className="text-sm text-red-700 dark:text-red-300">
                  Please read these important updates.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Alerts List */}
        {filtered.length > 0 ? (
          <div className="space-y-3">
            {filtered.map((alert) => (
              <Card
                key={alert.id}
                className={`cursor-pointer transition-opacity ${getSeverityColors(alert.severity)} ${alert.read ? "opacity-60" : ""}`}
                onClick={() => {
                  if (!alert.read) {
                    markCommunityAlertAsRead(alert.id)
                  }
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex-shrink-0 ${getIconColor(alert.severity)}`}
                    >
                      {alert.read ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        getAlertIcon(alert.type)
                      )}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p
                            className={`font-semibold ${getSeverityTextColors(alert.severity)}`}
                          >
                            {alert.title}
                          </p>
                          <p
                            className={`mt-1 text-sm ${getSeverityTextColors(alert.severity)}`}
                          >
                            {alert.message}
                          </p>
                        </div>
                        {!alert.read && (
                          <div className="flex-shrink-0">
                            <div className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
                          </div>
                        )}
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <span>{alert.municipality}</span>
                        <span>•</span>
                        <span>{new Date(alert.date).toLocaleDateString()}</span>
                        {alert.expiresAt && (
                          <>
                            <span>•</span>
                            <span>
                              Expires:{" "}
                              {new Date(alert.expiresAt).toLocaleDateString()}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 py-12 dark:border-gray-700 dark:bg-gray-900">
            <Info className="h-12 w-12 text-gray-400" />
            <p className="mt-2 text-center font-medium text-gray-600 dark:text-gray-400">
              No alerts found
            </p>
            <p className="text-center text-sm text-gray-500 dark:text-gray-500">
              Try adjusting your filters or check back later.
            </p>
          </div>
        )}

        <NearbyServicesArea />

        {/* Tips Section */}
        <Card className="border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-900">
          <CardContent className="p-4">
            <p className="font-semibold text-blue-800 dark:text-blue-200">
              💡 Tips to Stay Prepared
            </p>
            <ul className="mt-2 space-y-1 text-sm text-blue-700 dark:text-blue-300">
              <li>• Store 500L of water for emergency use</li>
              <li>• Report water leaks immediately to your municipality</li>
              <li>• Follow water restrictions to help conserve</li>
              <li>• Subscribe to municipal SMS alerts for real-time updates</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
