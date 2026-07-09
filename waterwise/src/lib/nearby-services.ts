import type { NearbyServiceCategory, NearbyServiceItem, NearbyServiceLocation } from "@/src/types/nearby-services"

const defaultServices: NearbyServiceItem[] = [
  {
    id: "rand-water",
    name: "Rand Water Emergency Contact",
    category: "water-emergency",
    distanceKm: 0.8,
    rating: 4.8,
    openingHours: "24/7",
    phone: "0860 10 10 60",
    website: "https://www.randwater.co.za/",
    address: "Rand Water, Johannesburg",
    location: { latitude: -26.206, longitude: 28.038 },
    isOpenNow: true,
    source: "mock",
  },
  {
    id: "aqua-leak",
    name: "Aqua Leak Solutions",
    category: "plumber",
    distanceKm: 2.4,
    rating: 4.6,
    openingHours: "Mon-Fri 08:00-17:00",
    phone: "011 555 1234",
    website: "https://www.google.com/search?q=Aqua+Leak+Solutions",
    address: "Sandton, Johannesburg",
    location: { latitude: -26.208, longitude: 28.045 },
    isOpenNow: true,
    source: "mock",
  },
  {
    id: "waterfix",
    name: "WaterFix Plumbing",
    category: "plumber",
    distanceKm: 3.1,
    rating: 4.5,
    openingHours: "24/7",
    phone: "011 555 5678",
    website: "https://www.google.com/search?q=WaterFix+Plumbing",
    address: "Rosebank, Johannesburg",
    location: { latitude: -26.203, longitude: 28.033 },
    isOpenNow: true,
    source: "mock",
  },
  {
    id: "hardware-1",
    name: "Build It Hardware",
    category: "hardware-store",
    distanceKm: 5.4,
    rating: 4.3,
    openingHours: "Mon-Sat 08:00-18:00",
    phone: "011 555 7788",
    address: "Midrand",
    location: { latitude: -26.218, longitude: 28.03 },
    isOpenNow: true,
    source: "mock",
  },
]

export function getNearbyServicesMock(
  location: NearbyServiceLocation | null,
  radiusKm: number,
  category: NearbyServiceCategory | "all"
): NearbyServiceItem[] {
  const base = defaultServices.filter((service) => {
    const withinRadius = service.distanceKm <= radiusKm
    const matchesCategory = category === "all" || service.category === category
    return withinRadius && matchesCategory
  })

  if (!location) return base

  return base.map((service) => ({
    ...service,
    distanceKm: Number((service.distanceKm + Math.abs(location.latitude - service.location.latitude) * 0.01).toFixed(1)),
  }))
}

export function buildDirectionsUrl(location: NearbyServiceLocation, destination: NearbyServiceLocation) {
  if (typeof window !== "undefined" && /iPhone|iPad|iPod/i.test(window.navigator.userAgent)) {
    return `https://maps.apple.com/?daddr=${destination.latitude},${destination.longitude}`
  }

  if (typeof window !== "undefined" && /Android/i.test(window.navigator.userAgent)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${destination.latitude},${destination.longitude}`
  }

  return `https://www.google.com/maps/dir/?api=1&destination=${destination.latitude},${destination.longitude}`
}
