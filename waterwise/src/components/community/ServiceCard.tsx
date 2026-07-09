"use client"

import { MapPin, Phone, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Service } from "@/src/types/Service"
import { buildDirectionsUrl } from "@/src/services/directions"

export default function ServiceCard({ service }: { service: Service }) {
  const url = buildDirectionsUrl(service.coordinates.latitude, service.coordinates.longitude, service.name)

  const handleDirections = () => {
    try {
      if (url.startsWith("http")) {
        window.open(url, "_blank")
      } else {
        // app scheme (google.navigation:, geo:, maps:)
        window.location.href = url
      }
    } catch (e) {
      window.open(url, "_blank")
    }
  }

  return (
    <div className="rounded-xl border p-3 bg-card">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-medium">{service.name}</p>
          <p className="text-sm text-muted-foreground">{service.category} • {service.address}</p>
          <p className="mt-1 text-sm text-muted-foreground">{service.distanceKm?.toFixed(1)} km</p>
        </div>

        <div className="flex flex-col gap-2">
          {service.phone && (
            <Button asChild size="sm" variant="outline">
              <a href={`tel:${service.phone}`}>
                <Phone className="mr-2 h-4 w-4" /> Call
              </a>
            </Button>
          )}

          <Button size="sm" onClick={handleDirections}>
            <MapPin className="mr-2 h-4 w-4" /> Directions
          </Button>

          {service.website && (
            <Button asChild size="sm" variant="ghost">
              <a href={service.website} target="_blank" rel="noreferrer">
                <Globe className="mr-2 h-4 w-4" /> Website
              </a>
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
