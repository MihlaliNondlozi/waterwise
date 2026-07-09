"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import mapboxgl from "mapbox-gl"
import "mapbox-gl/dist/mapbox-gl.css"
import { MapPin, Navigation, Phone, Search, SlidersHorizontal, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { NearbyServiceCategory, NearbyServiceItem, NearbyServiceLocation, NearbyServicesFilters } from "@/src/types/nearby-services"
import { buildDirectionsUrl, getNearbyServicesMock } from "@/src/lib/nearby-services"

const hasMapboxToken = Boolean(process.env.NEXT_PUBLIC_MAPBOX_TOKEN)
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ""

const categoryOptions: Array<{ value: NearbyServiceCategory | "all"; label: string }> = [
  { value: "all", label: "All services" },
  { value: "plumber", label: "Plumbers" },
  { value: "hardware-store", label: "Hardware stores" },
  { value: "water-emergency", label: "Emergency contacts" },
  { value: "municipal-office", label: "Municipal offices" },
]

const radiusOptions = [5, 10, 20]

export function NearbyServicesMap() {
  const mapContainer = useRef<HTMLDivElement | null>(null)
  const map = useRef<mapboxgl.Map | null>(null)
  const [location, setLocation] = useState<NearbyServiceLocation | null>(null)
  const [search, setSearch] = useState("")
  const [filters, setFilters] = useState<NearbyServicesFilters>({
    category: "all",
    radiusKm: 10,
    openNow: false,
    highestRated: false,
  })
  const [services, setServices] = useState<NearbyServiceItem[]>([])
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null)
  const [status, setStatus] = useState("Finding your location…")

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus("Geolocation is not supported in this browser.")
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }
        setLocation(nextLocation)
        setStatus("Showing nearby services")
      },
      () => {
        setStatus("Location access was denied. Showing default service options.")
      },
      { enableHighAccuracy: true }
    )
  }, [])

  useEffect(() => {
    const items = getNearbyServicesMock(location, filters.radiusKm, filters.category)
    const normalized = items.filter((item) => {
      if (!filters.openNow) return true
      return item.isOpenNow !== false
    })
    const ranked = filters.highestRated ? normalized.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)) : normalized
    setServices(ranked)
    if (!selectedServiceId && ranked[0]) setSelectedServiceId(ranked[0].id)
  }, [filters, location, selectedServiceId])

  useEffect(() => {
    if (!mapContainer.current || !location) return

    if (!hasMapboxToken) {
      setStatus("Mapbox token is not configured. Showing service list and directions instead.")
      return
    }

    if (map.current) {
      map.current.remove()
    }

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [location.longitude, location.latitude],
      zoom: 12,
    })

    const marker = new mapboxgl.Marker({ color: "#2563eb" })
      .setLngLat([location.longitude, location.latitude])
      .addTo(map.current)

    marker.setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML("<strong>Your location</strong>"))

    services.forEach((service) => {
      const markerEl = new mapboxgl.Marker({ color: "#f59e0b" })
        .setLngLat([service.location.longitude, service.location.latitude])
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(`<strong>${service.name}</strong><br />${service.address || "Service provider"}`))
        .addTo(map.current!)

      markerEl.getElement().addEventListener("click", () => setSelectedServiceId(service.id))
    })

    return () => {
      map.current?.remove()
      map.current = null
    }
  }, [location, services])

  const selectedService = useMemo(
    () => services.find((service) => service.id === selectedServiceId) ?? services[0] ?? null,
    [selectedServiceId, services]
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/20 p-3">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search providers or areas"
          className="max-w-xs"
        />
        <Select
          value={filters.category}
          onValueChange={(value) => setFilters((current) => ({ ...current, category: value as NearbyServiceCategory | "all" }))}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {categoryOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={String(filters.radiusKm)}
          onValueChange={(value) => setFilters((current) => ({ ...current, radiusKm: Number(value) }))}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Radius" />
          </SelectTrigger>
          <SelectContent>
            {radiusOptions.map((option) => (
              <SelectItem key={option} value={String(option)}>
                {option} km
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={() => setFilters((current) => ({ ...current, openNow: !current.openNow }))}>
          <SlidersHorizontal className="mr-2 h-4 w-4" />
          {filters.openNow ? "Open now" : "Any time"}
        </Button>
        <Button variant="outline" size="sm" onClick={() => setFilters((current) => ({ ...current, highestRated: !current.highestRated }))}>
          <Star className="mr-2 h-4 w-4" />
          {filters.highestRated ? "Top rated" : "Rated"}
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-3">
          <div className="rounded-xl border bg-card p-3 text-sm text-muted-foreground">
            {status}
          </div>
          {hasMapboxToken ? (
            <div ref={mapContainer} className="h-[320px] w-full overflow-hidden rounded-xl border" />
          ) : (
            <div className="flex h-[320px] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/30 p-6 text-center text-sm text-muted-foreground">
              <MapPin className="h-8 w-8 text-muted-foreground" />
              <p>Interactive map preview is unavailable until a Mapbox token is set.</p>
              <p className="text-xs">Use the provider list and directions below to find help quickly.</p>
            </div>
          )}
        </div>

        <div className="space-y-3">
          {selectedService ? (
            <Card className="border-primary/30">
              <CardHeader>
                <CardTitle className="text-base">{selectedService.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {selectedService.address}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Star className="h-4 w-4" />
                  {selectedService.rating?.toFixed(1) ?? "N/A"} rating • {selectedService.distanceKm.toFixed(1)} km away
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedService.phone ? (
                    <Button asChild size="sm" variant="outline">
                      <a href={`tel:${selectedService.phone}`}>
                        <Phone className="mr-2 h-4 w-4" />
                        Call
                      </a>
                    </Button>
                  ) : null}
                  <Button asChild size="sm">
                    <a href={buildDirectionsUrl(location ?? { latitude: -26.2041, longitude: 28.0473 }, selectedService.location)} target="_blank" rel="noreferrer">
                      <Navigation className="mr-2 h-4 w-4" />
                      Directions
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : null}

          <div className="space-y-2">
            {services
              .filter((service) => service.name.toLowerCase().includes(search.toLowerCase()))
              .map((service) => (
                <button
                  key={service.id}
                  type="button"
                  className={`w-full rounded-xl border p-3 text-left transition ${selectedServiceId === service.id ? "border-primary bg-primary/5" : "bg-card"}`}
                  onClick={() => setSelectedServiceId(service.id)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-medium">{service.name}</p>
                      <p className="text-sm text-muted-foreground">{service.address}</p>
                    </div>
                    <div className="text-sm text-muted-foreground">{service.distanceKm.toFixed(1)} km</div>
                  </div>
                </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}
