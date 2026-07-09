import { useEffect, useRef, useState } from "react"
import type { Service } from "@/src/types/Service"
import { fetchNearbyServices } from "@/src/services/overpass"
import { haversineDistanceKm } from "@/src/services/distance"

export function useNearbyServices(lat: number | null, lon: number | null, radiusKm = 10) {
  const [services, setServices] = useState<Service[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const ctrlRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (lat === null || lon === null) return
    setLoading(true)
    setError(null)
    ctrlRef.current?.abort()
    const ctrl = new AbortController()
    ctrlRef.current = ctrl
    const meters = Math.max(1000, Math.round(radiusKm * 1000))

    fetchNearbyServices(lat, lon, meters, ctrl.signal)
      .then((res) => {
        // compute distance
        const withDist = res.map((s) => ({ ...s, distanceKm: haversineDistanceKm({ latitude: lat, longitude: lon }, s.coordinates) }))
        setServices(withDist.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0)))
      })
      .catch((e) => {
        if (e.name !== "AbortError") setError(e.message || "Failed to fetch services")
        setServices([])
      })
      .finally(() => setLoading(false))

    return () => ctrl.abort()
  }, [lat, lon, radiusKm])

  return { services, loading, error }
}
