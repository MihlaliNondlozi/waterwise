"use client"

import { ExternalLink, MapPin, Phone, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { WaterAssistanceProvider } from "@/src/types/models"

interface ServiceProviderCardProps {
  provider: WaterAssistanceProvider
  userLocation?: { latitude: number; longitude: number }
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180

const getDistanceKm = (
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number }
) => {
  const earthRadiusKm = 6371
  const dLat = toRadians(to.latitude - from.latitude)
  const dLon = toRadians(to.longitude - from.longitude)
  const lat1 = toRadians(from.latitude)
  const lat2 = toRadians(to.latitude)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return earthRadiusKm * c
}

const formatDistance = (km: number) => {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`
  }
  return `${km.toFixed(1)} km`
}

export default function ServiceProviderCard({ provider, userLocation }: ServiceProviderCardProps) {
  const distance = userLocation
    ? formatDistance(getDistanceKm(userLocation, provider.coordinates))
    : provider.distance

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${provider.coordinates.latitude},${provider.coordinates.longitude}`

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-950">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {provider.name}
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {provider.specialization.join(" • ")}
          </p>
        </div>
        <span className={`rounded-full px-2 py-1 text-xs font-semibold ${provider.status === "Available" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}>
          {provider.status}
        </span>
      </div>

      <div className="mt-4 grid gap-2 text-sm text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <Phone className="size-4 text-sky-600" />
          <span>{provider.phone}</span>
        </div>
        {provider.website && (
          <div className="flex items-center gap-2">
            <ExternalLink className="size-4 text-sky-600" />
            <a
              href={provider.website}
              target="_blank"
              rel="noreferrer"
              className="underline-offset-2 transition hover:text-sky-700 dark:hover:text-sky-300"
            >
              Visit website
            </a>
          </div>
        )}
        <div className="flex items-center gap-2">
          <MapPin className="size-4 text-sky-600" />
          <span>{distance}</span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
        <div className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs font-medium dark:bg-slate-800">
          <Star className="size-4 text-amber-500" />
          {provider.rating.toFixed(1)}
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium dark:bg-slate-800">
          {provider.availability}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" asChild>
          <a href={`tel:${provider.phone.replace(/\s+/g, "")}`}>Call</a>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <a href={directionsUrl} target="_blank" rel="noreferrer">
            Directions
          </a>
        </Button>
      </div>
    </div>
  )
}
