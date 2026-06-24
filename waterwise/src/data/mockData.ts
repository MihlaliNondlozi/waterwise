import type { AppSettings, CommunityAlert, MeterReading, Plumber } from "@/src/lib/types"

export const defaultSettings: AppSettings = {
  theme: "light",
  household: {
    householdSize: 4,
    pool: true,
    garden: true,
    pets: 1,
  },
  notifications: {
    enabled: true,
    time: "09:00",
  },
}

export const mockReadings: MeterReading[] = [
  { id: "1", month: "Jan", year: 2026, meterReading: 126730, usage: 12000, cost: 298, capturedAt: "2026-01-28T10:00:00Z" },
  { id: "2", month: "Feb", year: 2026, meterReading: 138230, usage: 11500, cost: 285, capturedAt: "2026-02-27T10:00:00Z" },
  { id: "3", month: "Mar", year: 2026, meterReading: 148730, usage: 10500, cost: 261, capturedAt: "2026-03-29T10:00:00Z" },
  { id: "4", month: "Apr", year: 2026, meterReading: 161730, usage: 13000, cost: 322, capturedAt: "2026-04-28T10:00:00Z" },
  { id: "5", month: "May", year: 2026, meterReading: 174230, usage: 12500, cost: 310, capturedAt: "2026-05-29T10:00:00Z" },
  { id: "6", month: "Jun", year: 2026, meterReading: 192730, usage: 18500, cost: 459, capturedAt: "2026-06-17T10:00:00Z" },
]

export const communityAlerts: CommunityAlert[] = [
  {
    id: "1",
    title: "Johannesburg Water Maintenance",
    message: "Scheduled maintenance in northern suburbs on 28 June. Expect low pressure 08:00–14:00.",
    date: "2026-06-28",
    type: "maintenance",
    municipality: "Johannesburg Water",
  },
  {
    id: "2",
    title: "Scheduled Outage — Sandton",
    message: "Water supply interruption on 28 June due to pipe replacement on Rivonia Road.",
    date: "2026-06-28",
    type: "outage",
    municipality: "Johannesburg Water",
  },
  {
    id: "3",
    title: "Water Restriction Level Update",
    message: "Level 1 restrictions now in effect. No hosepipe use between 06:00 and 18:00.",
    date: "2026-06-15",
    type: "restriction",
    municipality: "City of Johannesburg",
  },
  {
    id: "4",
    title: "Report Leaks Promptly",
    message: "Help conserve water by reporting visible leaks on municipal infrastructure via the hotline.",
    date: "2026-06-10",
    type: "info",
    municipality: "Johannesburg Water",
  },
]

export const emergencyContacts = [
  { id: "1", title: "Water Emergency", subtitle: "Municipal Hotline", phone: "011 375 5555", icon: "droplet" },
  { id: "2", title: "Leak Reporting", subtitle: "24/7 Leak Line", phone: "011 688 1500", icon: "alert" },
  { id: "3", title: "Emergency Services", subtitle: "National Emergency", phone: "112", icon: "phone" },
]

export const mockPlumbers: Plumber[] = [
  { id: "1", name: "AquaFix Plumbing", distance: "1.2 km", phone: "011 234 5678", lat: -26.1076, lng: 28.0567 },
  { id: "2", name: "ProPipe Solutions", distance: "2.8 km", phone: "011 345 6789", lat: -26.1156, lng: 28.0478 },
  { id: "3", name: "WaterWise Plumbers", distance: "4.1 km", phone: "011 456 7890", lat: -26.0989, lng: 28.0634 },
]
