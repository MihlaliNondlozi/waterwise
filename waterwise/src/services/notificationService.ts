/**
 * Notification Service
 * Handles browser notifications and reminder scheduling
 */

import type { NotificationSettings } from "@/src/types/models"

interface ScheduledNotification {
  id: string
  time: string // HH:mm format
  message: string
  type: "reminder" | "alert" | "report"
  daysOfMonth: number[] // Days to show notification
}

export const notificationService = {
  /**
   * Request notification permission from user
   */
  async requestPermission(): Promise<boolean> {
    if (!("Notification" in window)) {
      console.log("Browser does not support notifications")
      return false
    }

    if (Notification.permission === "granted") {
      return true
    }

    if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission()
      return permission === "granted"
    }

    return false
  },

  /**
   * Send a browser notification
   */
  async sendNotification(
    title: string,
    options?: NotificationOptions
  ): Promise<void> {
    if (!("Notification" in window)) return

    if (Notification.permission === "granted") {
      new Notification(title, {
        icon: "/waterwise-logo.svg",
        ...options,
      })
    }
  },

  /**
   * Schedule a meter reading reminder
   * Calculates second-to-last and last day of month
   */
  scheduleMeterReadingReminders(
    reminderTime: string
  ): ScheduledNotification[] {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth() + 1

    // Get last day of month
    const lastDay = new Date(year, month, 0).getDate()

    return [
      {
        id: "reminder_second_last_day",
        time: reminderTime,
        message: "Meter Reading Due Tomorrow! Please submit your water reading.",
        type: "reminder",
        daysOfMonth: [lastDay - 1],
      },
      {
        id: "reminder_last_day",
        time: reminderTime,
        message: "Last Day to Submit Meter Reading! Submit now to avoid missing data.",
        type: "reminder",
        daysOfMonth: [lastDay],
      },
    ]
  },

  /**
   * Check if notification should be sent now
   */
  shouldSendNow(scheduledNotification: ScheduledNotification): boolean {
    const now = new Date()
    const today = now.getDate()
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`

    // Check if today is one of the scheduled days
    if (!scheduledNotification.daysOfMonth.includes(today)) {
      return false
    }

    // Check if it's within 5 minutes of scheduled time
    const [schedHour, schedMin] = scheduledNotification.time.split(":").map(Number)
    const schedDate = new Date()
    schedDate.setHours(schedHour, schedMin, 0, 0)

    const timeDiff = Math.abs(now.getTime() - schedDate.getTime())
    const minutesDiff = timeDiff / (1000 * 60)

    return minutesDiff <= 5
  },

  /**
   * Get readable scheduled notification times
   */
  getScheduleDisplay(reminders: ScheduledNotification[]): string[] {
    return reminders.map((reminder) => {
      const daysText =
        reminder.daysOfMonth.length === 1
          ? `on the ${reminder.daysOfMonth[0]}${this.getOrdinalSuffix(reminder.daysOfMonth[0])}`
          : `on days ${reminder.daysOfMonth.join(", ")}`

      return `${reminder.message} (${daysText} at ${reminder.time})`
    })
  },

  /**
   * Get ordinal suffix for day (st, nd, rd, th)
   */
  getOrdinalSuffix(day: number): string {
    if (day > 3 && day < 21) return "th"
    switch (day % 10) {
      case 1:
        return "st"
      case 2:
        return "nd"
      case 3:
        return "rd"
      default:
        return "th"
    }
  },

  /**
   * Parse time string (HH:mm) to minutes since midnight
   */
  timeToMinutes(timeStr: string): number {
    const [hours, minutes] = timeStr.split(":").map(Number)
    return hours * 60 + minutes
  },

  /**
   * Parse minutes since midnight to time string (HH:mm)
   */
  minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60) % 24
    const mins = minutes % 60
    return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`
  },

  /**
   * Validate time format (HH:mm)
   */
  isValidTimeFormat(timeStr: string): boolean {
    const regex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/
    return regex.test(timeStr)
  },

  /**
   * Get next notification time
   */
  getNextNotificationTime(settings: NotificationSettings): Date | null {
    if (!settings.enabled) return null

    const now = new Date()
    const [hours, minutes] = settings.reminderTime.split(":").map(Number)

    const nextTime = new Date()
    nextTime.setHours(hours, minutes, 0, 0)

    // If time has passed today, schedule for tomorrow
    if (nextTime <= now) {
      nextTime.setDate(nextTime.getDate() + 1)
    }

    return nextTime
  },

  /**
   * Calculate time until next notification
   */
  timeUntilNextNotification(settings: NotificationSettings): string | null {
    if (!settings.enabled) return null

    const nextTime = this.getNextNotificationTime(settings)
    if (!nextTime) return null

    const now = new Date()
    const diff = nextTime.getTime() - now.getTime()

    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  },

  /**
   * Setup local notification scheduler (for testing)
   * Note: For production, use a service worker or backend scheduling
   */
  setupLocalScheduler(
    settings: NotificationSettings,
    onNotification: (title: string, message: string) => void
  ): () => void {
    const interval = setInterval(() => {
      const now = new Date()
      const [schedHour, schedMin] = settings.reminderTime.split(":").map(Number)

      // Check if it's the scheduled time (within 1 minute)
      if (now.getHours() === schedHour && now.getMinutes() === schedMin) {
        onNotification(
          "Meter Reading Reminder",
          "Please submit your water meter reading."
        )
      }
    }, 60000) // Check every minute

    // Return cleanup function
    return () => clearInterval(interval)
  },
}
