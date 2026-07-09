export type NoticeSeverity = "critical" | "warning" | "info"

export type Notice = {
  id: string
  title: string
  area: string
  severity: NoticeSeverity
  date: string
  description: string
}
