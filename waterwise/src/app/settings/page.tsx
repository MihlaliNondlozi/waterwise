/**
 * Settings & Onboarding Page
 * Manage household profile, preferences, and app settings
 */

"use client"

import { useState } from "react"
import PageHeader from "@/src/components/PageHeader"
import { useWaterWise } from "@/src/contexts/WaterWiseContext"
import { NotificationRemindersCard } from "@/src/components/NotificationRemindersCard"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Home,
  Save,
  Moon,
  Sun,
  Plus,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from "lucide-react"
import type { HouseholdProfile } from "@/src/types/models"

export default function SettingsPage() {
  const {
    household,
    preferences,
    setHousehold,
    updateHousehold,
    updatePreferences,
    resetAppData,
  } = useWaterWise()

  const [editMode, setEditMode] = useState(!household)
  const [formData, setFormData] = useState(
    household || {
      id: `household_${Date.now()}`,
      householdSize: 4,
      hasPool: false,
      hasGarden: false,
      petCount: 0,
      irrigationSystem: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  )
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "success">(
    "idle"
  )

  const handleSave = async () => {
    setSaveStatus("saving")
    try {
      if (!household) {
        setHousehold(formData)
      } else {
        updateHousehold(formData)
      }
      setSaveStatus("success")
      setEditMode(false)

      setTimeout(() => {
        setSaveStatus("idle")
      }, 2000)
    } catch (error) {
      console.error("Failed to save", error)
      setSaveStatus("idle")
    }
  }

  const handleReset = () => {
    if (
      confirm(
        "Are you sure? This will clear all data including readings and settings."
      )
    ) {
      resetAppData()
      setEditMode(true)
      setFormData({
        id: `household_${Date.now()}`,
        householdSize: 4,
        hasPool: false,
        hasGarden: false,
        petCount: 0,
        irrigationSystem: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    }
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Settings"
        subtitle="Manage your profile and preferences"
      />

      <div className="space-y-4 p-4">
        {/* Household Profile Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Home className="h-5 w-5 text-blue-500" />
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Household Profile
              </h2>
            </div>
            {household && !editMode && (
              <button
                onClick={() => setEditMode(true)}
                className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              >
                Edit
              </button>
            )}
          </div>

          {editMode ? (
            <Card>
              <CardContent className="space-y-4 p-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Household Size
                  </label>
                  <select
                    value={formData.householdSize}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        householdSize: parseInt(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border-2 border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((size) => (
                      <option key={size} value={size}>
                        {size} {size === 1 ? "person" : "people"}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={formData.hasPool}
                    onChange={(e) =>
                      setFormData({ ...formData, hasPool: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Swimming Pool
                  </span>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={formData.hasGarden}
                    onChange={(e) =>
                      setFormData({ ...formData, hasGarden: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Garden/Irrigation
                  </span>
                </label>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Number of Pets
                  </label>
                  <select
                    value={formData.petCount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        petCount: parseInt(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border-2 border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                  >
                    {[0, 1, 2, 3, 4, 5].map((count) => (
                      <option key={count} value={count}>
                        {count === 0 ? "None" : count}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={handleSave}
                    disabled={saveStatus === "saving"}
                    className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400"
                  >
                    {saveStatus === "saving" && (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    )}
                    {saveStatus === "success" && (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    {saveStatus === "idle" && <Save className="h-4 w-4" />}
                    {saveStatus === "success" ? "Saved!" : "Save"}
                  </button>
                  {household && (
                    <button
                      onClick={() => {
                        setEditMode(false)
                        setFormData(household)
                      }}
                      className="flex-1 rounded-lg bg-gray-300 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-400 dark:bg-gray-700 dark:text-gray-300"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : household ? (
            <Card>
              <CardContent className="space-y-3 p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Household Size
                    </p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {household.householdSize}{" "}
                      {household.householdSize === 1 ? "person" : "people"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Pets
                    </p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {household.petCount}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {household.hasPool && (
                    <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      🏊 Pool
                    </span>
                  )}
                  {household.hasGarden && (
                    <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800 dark:bg-green-900 dark:text-green-200">
                      🌱 Garden
                    </span>
                  )}
                  {household.petCount > 0 && (
                    <span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                      🐾 Pets
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : null}
        </section>

        {/* Notifications Section */}
        <section>
          <NotificationRemindersCard />
        </section>

        {/* Theme Preferences */}
        <section className="space-y-3">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            Theme
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                { label: "Light", value: "light" as const, icon: Sun },
                { label: "Dark", value: "dark" as const, icon: Moon },
              ] as const
            ).map(({ label, value, icon: Icon }) => (
              <button
                key={value}
                onClick={() =>
                  updatePreferences({
                    ...preferences,
                    theme: value,
                  })
                }
                className={`flex items-center justify-center gap-2 rounded-lg px-4 py-3 transition-colors ${
                  preferences.theme === value
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Danger Zone */}
        <section className="space-y-3">
          <h2 className="font-semibold text-red-600 dark:text-red-400">
            Danger Zone
          </h2>
          <Card className="border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-900">
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600 dark:text-red-400" />
                <div>
                  <p className="font-semibold text-red-800 dark:text-red-200">
                    Reset All Data
                  </p>
                  <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                    This will permanently delete all your readings, settings,
                    and preferences. This action cannot be undone.
                  </p>
                </div>
              </div>
              <button
                onClick={handleReset}
                className="w-full rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
              >
                Reset App Data
              </button>
            </CardContent>
          </Card>
        </section>

        {/* App Info */}
        <section className="space-y-3 rounded-lg border border-gray-300 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
            WaterWise SA v1.0.0
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Smart water consumption tracking and leak detection for South Africa
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Data is stored locally on your device using browser storage.
          </p>
        </section>
      </div>
    </div>
  )
}
