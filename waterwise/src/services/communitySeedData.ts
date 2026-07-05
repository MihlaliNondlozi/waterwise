/**
 * Community Alerts Seed Data
 * Realistic South African municipal notices
 */

import type { CommunityAlert } from "@/src/types/models"

export const communitySeedData: CommunityAlert[] = [
  // June 2026 - Johannesburg
  {
    id: "alert_jnb_001",
    title: "Scheduled Water Maintenance - Sandton",
    message:
      "Scheduled water supply maintenance on 28 June from 08:00 to 14:00 in the Sandton area. Expect low pressure or temporary interruptions. Please store water for essential use.",
    date: "2026-06-25",
    expiresAt: "2026-06-28T14:00:00Z",
    type: "maintenance",
    municipality: "Johannesburg Water",
    severity: "warning",
    read: false,
  },
  {
    id: "alert_jnb_002",
    title: "Water Outage - Northern Suburbs",
    message:
      "Emergency repair required on main water supply line. Northern suburbs (Fourways, Sunninghill) may experience outages for 24-48 hours. Temporary water tankers available at community centers.",
    date: "2026-06-20",
    expiresAt: "2026-06-22T00:00:00Z",
    type: "outage",
    municipality: "Johannesburg Water",
    severity: "critical",
    read: false,
  },
  {
    id: "alert_jnb_003",
    title: "Level 1 Water Restrictions in Effect",
    message:
      "City of Johannesburg has declared Level 1 water restrictions. No hosepipe use between 06:00 and 18:00. No water fountains. Please comply to help preserve our water supply.",
    date: "2026-06-15",
    expiresAt: "2026-07-15T23:59:59Z",
    type: "restriction",
    municipality: "City of Johannesburg",
    severity: "warning",
    read: false,
  },

  // Cape Town
  {
    id: "alert_cpt_001",
    title: "Pipe Burst Repair - Observatory",
    message:
      "Large water main burst on Lower Main Road, Observatory. Repairs ongoing. Expect supply disruptions in Observatory and surrounding areas until 30 June.",
    date: "2026-06-18",
    expiresAt: "2026-06-30T00:00:00Z",
    type: "maintenance",
    municipality: "City of Cape Town Water and Sanitation",
    severity: "critical",
    read: false,
  },
  {
    id: "alert_cpt_002",
    title: "Water Pressure Fluctuations",
    message:
      "Water supply maintenance in the Southern Suburbs may cause temporary pressure fluctuations. If you experience discolored water, run taps for 5-10 minutes before using.",
    date: "2026-06-22",
    expiresAt: "2026-06-23T18:00:00Z",
    type: "maintenance",
    municipality: "City of Cape Town Water and Sanitation",
    severity: "info",
    read: false,
  },
  {
    id: "alert_cpt_003",
    title: "Water Restrictions Update",
    message:
      "Current water restrictions: Level 3 in effect. Hosepipe use prohibited 06:00-18:00. No car washing except with bucket. Reporting required for leaks over 5L/minute.",
    date: "2026-06-10",
    expiresAt: "2026-08-01T23:59:59Z",
    type: "restriction",
    municipality: "City of Cape Town",
    severity: "warning",
    read: false,
  },

  // Durban
  {
    id: "alert_dbn_001",
    title: "Water Quality Advisory",
    message:
      "Water quality testing detected elevated turbidity in the supply. Boil water if you have an immune compromised household member. Testing underway, updates hourly.",
    date: "2026-06-24",
    expiresAt: "2026-06-25T12:00:00Z",
    type: "emergency",
    municipality: "eThekwini Municipality",
    severity: "critical",
    read: false,
  },
  {
    id: "alert_dbn_002",
    title: "Maintenance Notice - South Durban",
    message:
      "Water supply upgrade in South Durban (Phoenix, Kwa-Mashu areas). Minor interruptions expected. We apologize for any inconvenience.",
    date: "2026-06-19",
    expiresAt: "2026-06-27T00:00:00Z",
    type: "maintenance",
    municipality: "eThekwini Municipality",
    severity: "info",
    read: false,
  },

  // Pretoria
  {
    id: "alert_pta_001",
    title: "Water Tender Notice",
    message:
      "City of Tshwane is implementing new water tariffs from 1 July 2026. Average increase of 8%. View tariff schedules on our website.",
    date: "2026-06-16",
    expiresAt: "2026-07-01T00:00:00Z",
    type: "info",
    municipality: "City of Tshwane",
    severity: "info",
    read: false,
  },
  {
    id: "alert_pta_002",
    title: "Water Loss Initiative",
    message:
      "Report any water leaks or breaks immediately: 0861-083-000. Every drop counts. Help us reduce non-revenue water losses.",
    date: "2026-06-12",
    expiresAt: "2026-08-12T00:00:00Z",
    type: "info",
    municipality: "City of Tshwane",
    severity: "info",
    read: false,
  },

  // General/National
  {
    id: "alert_national_001",
    title: "World Water Day Campaign",
    message:
      "This June, join the #ZeroWaste water campaign. Track your usage daily. Share your conservation tips. Together we can reduce consumption by 15%.",
    date: "2026-06-01",
    expiresAt: "2026-06-30T23:59:59Z",
    type: "info",
    municipality: "Department of Water and Sanitation",
    severity: "info",
    read: false,
  },
  {
    id: "alert_national_002",
    title: "Report Water Theft & Illegal Use",
    message:
      "Report illegal water connections and water theft: SMS 'WATER' to 32729. Reporting is anonymous. Help protect our water resources.",
    date: "2026-06-05",
    expiresAt: "2026-12-31T23:59:59Z",
    type: "info",
    municipality: "Department of Water and Sanitation",
    severity: "info",
    read: false,
  },

  // Historical (May and earlier)
  {
    id: "alert_hist_001",
    title: "RESOLVED: Water Outage - Central Johannesburg",
    message:
      "Water supply has been restored to central Johannesburg areas. Thank you for your patience during the emergency repair.",
    date: "2026-05-28",
    expiresAt: "2026-05-30T00:00:00Z",
    type: "outage",
    municipality: "Johannesburg Water",
    severity: "warning",
    read: true,
  },
  {
    id: "alert_hist_002",
    title: "May Water Usage Report Available",
    message:
      "Your May 2026 water usage report is ready. View insights and recommendations in your WaterWise dashboard.",
    date: "2026-05-31",
    expiresAt: "2026-06-30T00:00:00Z",
    type: "info",
    municipality: "WaterWise SA",
    severity: "info",
    read: true,
  },
]

/**
 * Seed community alerts into storage
 */
export function seedCommunityAlerts(): CommunityAlert[] {
  // Filter out expired alerts
  const now = new Date()
  return communitySeedData.filter((alert) => {
    if (!alert.expiresAt) return true
    return new Date(alert.expiresAt) > now
  })
}

/**
 * Get alerts by municipality
 */
export function getAlertsByMunicipality(
  municipality: string
): CommunityAlert[] {
  return communitySeedData.filter((alert) => alert.municipality === municipality)
}

/**
 * Get alerts by type
 */
export function getAlertsByType(type: CommunityAlert["type"]): CommunityAlert[] {
  return communitySeedData.filter((alert) => alert.type === type)
}

/**
 * Get active alerts (not expired)
 */
export function getActiveAlerts(): CommunityAlert[] {
  const now = new Date()
  return communitySeedData.filter(
    (alert) => !alert.expiresAt || new Date(alert.expiresAt) > now
  )
}

/**
 * Get critical alerts
 */
export function getCriticalAlerts(): CommunityAlert[] {
  return getActiveAlerts().filter((alert) => alert.severity === "critical")
}
