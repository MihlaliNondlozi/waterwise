"use client"

import dynamic from "next/dynamic"
import { useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import SearchBar from "./SearchBar"
import RadiusSelector from "./RadiusSelector"
import CategoryFilter from "./CategoryFilter"
import EmergencyContacts from "./EmergencyContacts"
import WaterNotices from "./WaterNotices"
import ServiceCard from "./ServiceCard"
import LoadingMap from "./LoadingMap"
import { useLocation } from "@/src/hooks/useLocation"
import { useNearbyServices } from "@/src/hooks/useNearbyServices"
import type { Service } from "@/src/types/Service"

const MapContainer = dynamic(() => import("./LeafletMap"), { ssr: false })

export default function CommunityMap() {
  const { location, loading: locating, error, request, setLocation } = useLocation()
  const [radiusKm, setRadiusKm] = useState(5)
  const [category, setCategory] = useState<string>("all")

  const lat = location?.latitude ?? null
  const lon = location?.longitude ?? null
  const { services, loading } = useNearbyServices(lat, lon, radiusKm)

  const filtered = useMemo(() => {
    if (!services) return [] as Service[]
    if (category === "all") return services
    return services.filter((s) => s.category === category)
  }, [services, category])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/20 p-3">
        <SearchBar onSelect={(latSel, lonSel) => setLocation({ latitude: latSel, longitude: lonSel })} />
        <RadiusSelector value={radiusKm} onChange={setRadiusKm} />
        <CategoryFilter value={category} onChange={setCategory} />
        <div className="ml-auto">
          <button className="rounded-full bg-blue-600 px-3 py-1 text-white" onClick={request}>Use my location</button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-3">
          <div className="rounded-xl border bg-card p-3 text-sm text-muted-foreground">
            {locating ? "Finding your location…" : error ? `Location: ${error}` : "Nearby water services"}
          </div>

          {typeof window === "undefined" ? (
            <LoadingMap />
          ) : (
            <MapContainer center={location} services={filtered} />
          )}
        </div>

        <div className="space-y-3">
          <Card>
            <CardContent>
              <EmergencyContacts />
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <WaterNotices />
            </CardContent>
          </Card>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Services</h3>
            {loading ? (
              <div>Loading services…</div>
            ) : filtered.length === 0 ? (
              <div className="text-sm text-muted-foreground">No services found for the selected area/radius.</div>
            ) : (
              filtered.map((s) => <ServiceCard key={s.id} service={s} />)
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
