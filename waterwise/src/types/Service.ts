export type ServiceCategory =
  | "plumber"
  | "plumbing-supplier"
  | "hardware-store"
  | "municipal-office"
  | "water-utility"
  | "other"

export type Service = {
  id: string
  name: string
  category: ServiceCategory
  address?: string
  phone?: string
  website?: string
  coordinates: { latitude: number; longitude: number }
  distanceKm?: number
  opening_hours?: string
}
