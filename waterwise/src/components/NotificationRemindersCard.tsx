/**
 * Notifications Reminders Card Component
 * Displays upcoming meter reading reminder dates
 */

"use client"

import { useState } from "react"
import { useWaterWise } from "@/src/contexts/WaterWiseContext"
import { notificationService } from "@/src/services/notificationService"
import { Card, CardContent } from "@/components/ui/card"
import { Bell, Clock, AlertCircle, Check } from "lucide-react"

export function NotificationRemindersCard() {
  const { notifications, updateNotifications } = useWaterWise()
  const [editMode, setEditMode] = useState(false)
  const [tempTime, setTempTime] = useState(notifications.reminderTime)

  const schedules = notificationService.scheduleMeterReadingReminders(
    notifications.reminderTime
  )
  const scheduleDisplay = notificationService.getScheduleDisplay(schedules)

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTempTime(e.target.value)
  }

  const handleSave = () => {
    if (notificationService.isValidTimeFormat(tempTime)) {
      updateNotifications({
        ...notifications,
        reminderTime: tempTime,
      })
      setEditMode(false)
    }
  }

  const timeUntil = notificationService.timeUntilNextNotification(notifications)

  return (
    <Card>
      <CardContent className="p-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-blue-500" />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Meter Reading Reminders
              </h3>
            </div>
            <div
              className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                notifications.enabled
                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                  : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
              }`}
            >
              {notifications.enabled ? "Enabled" : "Disabled"}
            </div>
          </div>

          {notifications.enabled && (
            <>
              {editMode ? (
                <div className="space-y-3 rounded-lg bg-blue-50 p-3 dark:bg-blue-900">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Reminder Time
                  </label>
                  <input
                    type="time"
                    value={tempTime}
                    onChange={handleTimeChange}
                    className="w-full rounded-lg border-2 border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleSave}
                      className="flex-1 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setTempTime(notifications.reminderTime)
                        setEditMode(false)
                      }}
                      className="flex-1 rounded-lg bg-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-400 dark:bg-gray-600 dark:text-gray-300"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {notifications.reminderTime}
                      </span>
                    </div>
                    <button
                      onClick={() => setEditMode(true)}
                      className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      Edit
                    </button>
                  </div>

                  {timeUntil && (
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Next in: {timeUntil}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Scheduled Reminders:
                </p>
                {scheduleDisplay.map((schedule, idx) => (
                  <div key={idx} className="flex gap-2 rounded-lg bg-blue-50 p-2 dark:bg-blue-900">
                    <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-600 dark:text-blue-400" />
                    <p className="text-xs text-blue-800 dark:text-blue-200">
                      {schedule}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {!notifications.enabled && (
            <div className="flex items-start gap-2 rounded-lg bg-yellow-50 p-3 dark:bg-yellow-900">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-yellow-600 dark:text-yellow-400" />
              <p className="text-xs text-yellow-700 dark:text-yellow-200">
                Notifications are disabled. Enable them to receive reminders.
              </p>
            </div>
          )}

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={notifications.enabled}
              onChange={(e) =>
                updateNotifications({
                  ...notifications,
                  enabled: e.target.checked,
                })
              }
              className="h-4 w-4 rounded border-gray-300"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              Enable reminders
            </span>
          </label>
        </div>
      </CardContent>
    </Card>
  )
}
