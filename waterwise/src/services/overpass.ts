import type { Service } from "@/src/types/Service"
import { haversineDistanceKm } from "@/src/services/distance"

const OVERPASS = "https://overpass-api.de/api/interpreter"

export async function fetchNearbyServices(lat: number, lon: number, radiusMeters: number, signal?: AbortSignal): Promise<Service[]> {
  const q = `
  [out:json][timeout:25];
  (
    node(around:${radiusMeters},${lat},${lon})["shop"~"plumb|hardware|bath|kitchen|tools|building|supplier",i];
    node(around:${radiusMeters},${lat},${lon})["name"~"plumb|plumbing|plumber|water|municipal|utility|rand water|emergency",i];
    way(around:${radiusMeters},${lat},${lon})["shop"~"plumb|hardware|bath|kitchen|tools|building|supplier",i];
    way(around:${radiusMeters},${lat},${lon})["name"~"plumb|plumbing|plumber|water|municipal|utility|rand water|emergency",i];
  );
  out center tags;
  `

  const res = await fetch(OVERPASS, { method: "POST", headers: { "Content-Type": "text/plain" }, body: q, signal })
  if (!res.ok) throw new Error("Overpass query failed")
  const json = await res.json()
  const elements = json.elements || []

  const services: Service[] = elements.map((el: any) => {
    const latEl = el.lat ?? el.center?.lat
    const lonEl = el.lon ?? el.center?.lon
    const name = el.tags?.name ?? el.tags?.operator ?? "Unnamed"
    const phone = el.tags?.phone ?? el.tags?.telephone ?? el.tags?.["contact:phone"]
    const website = el.tags?.website ?? el.tags?.url
    const addressParts = [el.tags?.["addr:housenumber"], el.tags?.["addr:street"], el.tags?.["addr:city"]].filter(Boolean)
    const address = addressParts.join(", ")

    const cat = classify(el.tags || {})

    const s: Service = {
      id: `${el.type}-${el.id}`,
      name,
      category: cat,
      address: address || undefined,
      phone,
      website,
      coordinates: { latitude: Number(latEl), longitude: Number(lonEl) },
      opening_hours: el.tags?.opening_hours,
    }
    s.distanceKm = haversineDistanceKm({ latitude: lat, longitude: lon }, s.coordinates)
    return s
  })

  // Deduplicate by id
  const map = new Map<string, Service>()
  for (const s of services) map.set(s.id, s)
  return Array.from(map.values()).sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0))
}

function classify(tags: Record<string, any>): Service["category"] {
  const name = (tags.name || "").toLowerCase()
  const shop = (tags.shop || "").toLowerCase()
  if (shop.includes("plumb") || name.includes("plumb") || name.includes("plumber")) return "plumber"
  if (shop.includes("hardware") || name.includes("hardware")) return "hardware-store"
  if (name.includes("water") || tags.office === "water_utility" || (tags.operator || "").toLowerCase().includes("water")) return "water-utility"
  if (name.includes("municipal") || name.includes("municipality")) return "municipal-office"
  return "other"
}
