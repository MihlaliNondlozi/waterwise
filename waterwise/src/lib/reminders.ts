export interface ReminderDate {
  date: Date
  label: string
  message: string
}

export function getReminderDates(now = new Date()): ReminderDate[] {
  const year = now.getFullYear()
  const month = now.getMonth()
  const lastDay = new Date(year, month + 1, 0).getDate()
  const secondLastDay = lastDay - 1

  const monthName = now.toLocaleDateString("en-ZA", { month: "long" })

  return [
    {
      date: new Date(year, month, secondLastDay),
      label: `${secondLastDay} ${monthName}`,
      message: "Time to submit your water meter reading.",
    },
    {
      date: new Date(year, month, lastDay),
      label: `${lastDay} ${monthName}`,
      message: "Reminder: Tomorrow is the last day to capture your reading.",
    },
  ]
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) return false
  if (Notification.permission === "granted") return true
  if (Notification.permission === "denied") return false
  const result = await Notification.requestPermission()
  return result === "granted"
}

export function showNotification(title: string, body: string): void {
  if (typeof window === "undefined" || !("Notification" in window)) return
  if (Notification.permission === "granted") {
    new Notification(title, { body, icon: "/waterwise-logo.svg" })
  }
}

export function scheduleReminders(
  enabled: boolean,
  time: string,
  onReminder: (message: string) => void
): () => void {
  if (!enabled || typeof window === "undefined") return () => {}

  const [hours, minutes] = time.split(":").map(Number)
  const reminders = getReminderDates()
  const intervals: ReturnType<typeof setInterval>[] = []

  const check = () => {
    const now = new Date()
    const today = now.toDateString()
    const stored = localStorage.getItem("waterwise-reminder-sent") || ""

    for (const reminder of reminders) {
      if (reminder.date.toDateString() === today) {
        const key = `${today}-${reminder.label}`
        if (stored.includes(key)) continue
        if (now.getHours() >= hours && now.getMinutes() >= minutes) {
          onReminder(reminder.message)
          showNotification("WaterWise SA", reminder.message)
          localStorage.setItem("waterwise-reminder-sent", stored + key + ",")
        }
      }
    }
  }

  check()
  const interval = setInterval(check, 60000)
  intervals.push(interval)

  return () => intervals.forEach(clearInterval)
}

// Future FCM integration hook
export interface PushNotificationProvider {
  subscribe: () => Promise<string | null>
  unsubscribe: () => Promise<void>
}

export const fcmProvider: PushNotificationProvider = {
  subscribe: async () => {
    // Placeholder for Firebase Cloud Messaging
    console.info("[WaterWise] FCM subscribe — not yet implemented")
    return null
  },
  unsubscribe: async () => {
    console.info("[WaterWise] FCM unsubscribe — not yet implemented")
  },
}
