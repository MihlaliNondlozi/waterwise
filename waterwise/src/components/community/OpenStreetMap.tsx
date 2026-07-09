"use client"

import { MapContainer, TileLayer, Marker, Popup, ZoomControl } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { useEffect } from "react"
import { useLocation } from "@/src/hooks/useLocation"
import MapLoading from "./MapLoading"
import MapError from "./MapError"

delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
})

const DEFAULT = { latitude: -26.2041, longitude: 28.0473 }

export default function OpenStreetMap({ children }: { children?: React.ReactNode }) {
  const { location, loading, error, permissionDenied, permissionGranted, request, setLocation } = useLocation()

  const center = location ?? DEFAULT
  const zoom = location ? 15 : 12

  // ensure map library styles are loaded on client
  useEffect(() => {
    // no-op; ensure this is client-only
  }, [])

  if (loading && !location) return <MapLoading />

  return (
    <div>
      {permissionDenied && (
        <div className="mb-3">
          <MapError
            message={error ?? "Location access was denied."}
            onRetry={() => request()}
            onUseDefault={() => setLocation(DEFAULT)}
          />
        </div>
      )}

      <div className="overflow-hidden rounded-xl">
        <MapContainer center={[center.latitude, center.longitude]} zoom={zoom} className="h-[360px] w-full" scrollWheelZoom={true} zoomControl={false}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <ZoomControl position="topright" />
          {location && (
            <Marker position={[location.latitude, location.longitude]}>
              <Popup>You are here</Popup>
            </Marker>
          )}
          {children}
        </MapContainer>
      </div>
    </div>
  )
}
