export type NearbyServiceCategory =
  | "plumber"
  | "plumbing-supplier"
  | "hardware-store"
  | "water-emergency"
  | "municipal-office"

export interface NearbyServiceLocation {
  latitude: number
  longitude: number
}

export interface NearbyServiceItem {
  id: string
  name: string
  category: NearbyServiceCategory
  distanceKm: number
  rating?: number
  openingHours?: string
  phone?: string
  website?: string
  address?: string
  location: NearbyServiceLocation
  isOpenNow?: boolean
  source: "mock" | "osm" | "google"
}

export interface NearbyServicesFilters {
  category: NearbyServiceCategory | "all"
  radiusKm: number
  openNow: boolean
  highestRated: boolean
}

export interface NearbyServicesState {
  location: NearbyServiceLocation | null
  locationLabel: string
  services: NearbyServiceItem[]
  loading: boolean
  error: string | null
  selectedServiceId: string | null
}
