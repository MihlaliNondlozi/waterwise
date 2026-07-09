"use client"

import dynamic from "next/dynamic"
import ServiceCard from "@/src/components/community/ServiceCard"
import ServiceMarker from "@/src/components/community/ServiceMarker"
import { useLocation } from "@/src/hooks/useLocation"
import SearchBar from "@/src/components/community/SearchBar"
import { useNearbyServices } from "@/src/hooks/useNearbyServices"
import { useEffect, useMemo, useState } from "react"
import type { ServiceCategory } from "@/src/types/Service"

const RADIUS_OPTIONS = [1, 5, 10, 20, 50]
const CATEGORY_OPTIONS: { key: ServiceCategory; label: string }[] = [
  { key: "plumber", label: "Plumbers" },
  { key: "hardware-store", label: "Hardware Stores" },
  { key: "municipal-office", label: "Municipal Offices" },
  { key: "water-utility", label: "Water Utilities" },
]

const LS_RADIUS_KEY = "nearby_radius_km"
const LS_CATEGORIES_KEY = "nearby_categories"

const OpenStreetMap = dynamic(() => import("@/src/components/community/OpenStreetMap"), { ssr: false })

export default function NearbyServicesArea() {
  const { location, setLocation } = useLocation()
  const lat = location?.latitude ?? null
  const lon = location?.longitude ?? null

  const [radiusKm, setRadiusKm] = useState<number>(() => {
    try {
      const v = typeof window !== "undefined" ? localStorage.getItem(LS_RADIUS_KEY) : null
      return v ? Number(v) : 10
    } catch {
      return 10
    }
  })

  const [selectedCategories, setSelectedCategories] = useState<ServiceCategory[]>(() => {
    try {
      const v = typeof window !== "undefined" ? localStorage.getItem(LS_CATEGORIES_KEY) : null
      return v ? (JSON.parse(v) as ServiceCategory[]) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(LS_RADIUS_KEY, String(radiusKm))
    } catch {}
  }, [radiusKm])

  useEffect(() => {
    try {
      localStorage.setItem(LS_CATEGORIES_KEY, JSON.stringify(selectedCategories))
    } catch {}
  }, [selectedCategories])

  const { services, loading, error } = useNearbyServices(lat, lon, radiusKm)

  // client-side filter by categories; empty selection means show all
  const filteredServices = useMemo(() => {
    if (!services) return services
    if (selectedCategories.length === 0) return services
    return services.filter((s) => selectedCategories.includes(s.category))
  }, [services, selectedCategories])

  // ensure services sorted by distance (useNearbyServices already sorts but keep safeguard)
  const sortedServices = useMemo(() => {
    return filteredServices ? [...filteredServices].sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0)) : filteredServices
  }, [filteredServices])

  return (
    <div>
      <div className="mb-3">
        <SearchBar onSelect={(loc) => setLocation(loc)} />
      </div>
      <div className="mb-3 flex flex-col gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="text-sm font-medium">Radius:</div>
          {RADIUS_OPTIONS.map((r) => (
            <button
              key={r}
              onClick={() => setRadiusKm(r)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${radiusKm === r ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
            >
              {r} km
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="text-sm font-medium">Category:</div>
          {CATEGORY_OPTIONS.map((c) => {
            const active = selectedCategories.includes(c.key)
            return (
              <button
                key={c.key}
                onClick={() => {
                  setSelectedCategories((prev) => (prev.includes(c.key) ? prev.filter((k) => k !== c.key) : [...prev, c.key]))
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${active ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
              >
                {c.label}
              </button>
            )
          })}
          <button
            onClick={() => setSelectedCategories([])}
            className="rounded-full px-3 py-1 text-xs font-medium bg-gray-100 text-gray-700 hover:bg-gray-200"
          >
            Clear
          </button>
        </div>
      </div>

      <OpenStreetMap>
        {/* render markers for filtered & sorted services */}
        {sortedServices?.map((s) => (
          <ServiceMarker key={s.id} service={s} />
        ))}
      </OpenStreetMap>

      <div className="mt-3 space-y-3">
        {loading && <p className="text-sm text-gray-500">Searching nearby services...</p>}
        {error && <p className="text-sm text-red-500">{error}</p>}
        {sortedServices && sortedServices.length === 0 && <p className="text-sm text-gray-500">No services found within {radiusKm} km.</p>}
        {sortedServices && sortedServices.map((s) => <ServiceCard key={s.id} service={s} />)}
      </div>
    </div>
  )
}
