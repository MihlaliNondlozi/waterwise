"use client"

import { useEffect, useMemo, useState } from "react"
import { MapPin, ShieldCheck, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import ServiceProviderCard from "@/src/components/community/ServiceProviderCard"
import type { WaterAssistanceProvider } from "@/src/types/models"

const providers: WaterAssistanceProvider[] = [
  {
    id: "rand-water",
    name: "Rand Water Emergency Contact",
    phone: "0860 10 10 60",
    email: "info@randwater.co.za",
    distance: "0.8 km",
    specialization: ["Emergency Support", "Water Supply"],
    rating: 4.8,
    availability: "Available",
    status: "Available",
    website: "https://www.randwater.co.za/",
    coordinates: { latitude: -26.2060, longitude: 28.0378 },
  },
  {
    id: "plumber-1",
    name: "Aqua Leak Solutions",
    phone: "011 555 1234",
    email: "hello@aqualek.co.za",
    distance: "2.4 km",
    specialization: ["Leak Detection", "Burst Pipes"],
    rating: 4.6,
    availability: "Available",
    status: "Available",
    website: "https://www.google.com/search?q=Aqua+Leak+Solutions",
    coordinates: { latitude: -26.2080, longitude: 28.0450 },
  },
  {
    id: "plumber-2",
    name: "WaterFix Plumbing",
    phone: "011 555 5678",
    email: "support@waterfix.co.za",
    distance: "3.0 km",
    specialization: ["Emergency Repairs", "Water Meter Repairs"],
    rating: 4.5,
    availability: "Available",
    status: "Available",
    website: "https://www.google.com/search?q=WaterFix+Plumbing",
    coordinates: { latitude: -26.2025, longitude: 28.0325 },
  },
  {
    id: "repair-shop",
    name: "Water Leak Repair Shop",
    phone: "011 555 7788",
    email: "service@leakrepair.co.za",
    distance: "4.1 km",
    specialization: ["Repair Parts", "Emergency Service"],
    rating: 4.3,
    availability: "Limited",
    status: "Limited",
    website: "https://www.google.com/search?q=Water+Leak+Repair+Shop",
    coordinates: { latitude: -26.2180, longitude: 28.0300 },
  },
]

const DEFAULT_LOCATION = { latitude: -26.2060, longitude: 28.0378 }

export default function WaterAssistanceMap() {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null)
  const [permissionState, setPermissionState] = useState<"pending" | "granted" | "denied">("pending")

  useEffect(() => {
    if (!navigator.geolocation) {
      setPermissionState("denied")
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        setPermissionState("granted")
      },
      () => {
        setPermissionState("denied")
      },
      { timeout: 8000 }
    )
  }, [])

  const activeLocation = location ?? DEFAULT_LOCATION

  const center = useMemo(
    () => ({
      lat: activeLocation.latitude,
      lng: activeLocation.longitude,
    }),
    [activeLocation]
  )

  return (
    <section className="rounded-[2rem] border border-slate-200 bg-slate-50 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-950">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700 dark:text-sky-300">
            Nearby Water Assistance
          </p>
          <h2 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">
            Emergency contacts and local plumbers
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Share your location to see nearby service providers and quick routes.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-2xl bg-white px-3 py-2 text-sm text-slate-600 shadow-sm dark:bg-slate-900 dark:text-slate-300">
          <ShieldCheck className="size-4 text-sky-600" />
          {permissionState === "pending" ? "Requesting location..." : permissionState === "granted" ? "Location enabled" : "Location unavailable"}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <div className="aspect-[16/9] bg-slate-200 p-4 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <div className="relative h-full w-full rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-100 text-center dark:border-slate-600 dark:bg-slate-950">
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                <MapPin className="size-10 text-sky-500" />
                <p className="max-w-xs text-sm font-medium leading-6">
                  This is a placeholder map. In a future release, this will be replaced with an interactive Google Maps or Mapbox integration.
                </p>
                <div className="rounded-full bg-slate-200 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  Mock map preview
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-1 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300">
                <Sparkles className="size-4" /> Estimated location
              </span>
              <span>{center.lat.toFixed(4)}, {center.lng.toFixed(4)}</span>
              <span className="ml-auto text-xs uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Mock map layer</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-[1.75rem] bg-white p-4 shadow-sm dark:bg-slate-950">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Location status</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {permissionState === "pending"
                    ? "Waiting for browser permission"
                    : permissionState === "granted"
                    ? "Your current coordinates are being used for distance estimates."
                    : "You can still view nearby providers using the default location."}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setLocation(DEFAULT_LOCATION)}>
                Reset location
              </Button>
            </div>
          </div>

          <div className="rounded-[1.75rem] bg-white p-4 shadow-sm dark:bg-slate-950">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Quick help</p>
            <ul className="mt-3 space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li>• In future, this will show live plumber markers.</li>
              <li>• Directions will open in Google Maps.</li>
              <li>• Real-time distance updates will use your GPS coordinates.</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {providers.map((provider) => (
          <ServiceProviderCard key={provider.id} provider={provider} userLocation={location ?? DEFAULT_LOCATION} />
        ))}
      </div>
    </section>
  )
}
