"use client"

import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import type { Service } from "@/src/types/Service"
import type { LatLon } from "@/src/hooks/useLocation"
import { useEffect } from "react"

// Ensure default icon images resolve
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
})

function Recenter({ center }: { center: LatLon | null }) {
  const map = useMap()
  useEffect(() => {
    if (!center) return
    map.setView([center.latitude, center.longitude], map.getZoom())
  }, [center, map])
  return null
}

export default function LeafletMap({ center, services }: { center: LatLon | null; services: Service[] }) {
  const defaultCenter = { latitude: -26.2041, longitude: 28.0473 } // Johannesburg
  const c = center ?? defaultCenter

  return (
    <MapContainer center={[c.latitude, c.longitude]} zoom={13} className="h-[360px] w-full rounded-xl" scrollWheelZoom={true}>
      <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {/* user location marker */}
      {center && (
        <Marker position={[center.latitude, center.longitude]}>
          <Popup>Your location</Popup>
        </Marker>
      )}

      {/* service markers */}
      {services.map((s) => (
        <CircleMarker key={s.id} center={[s.coordinates.latitude, s.coordinates.longitude]} pathOptions={{ color: "#f59e0b", fillColor: "#f59e0b" }} radius={8}>
          <Popup>
            <div>
              <strong>{s.name}</strong>
              <div className="text-sm">{s.address}</div>
            </div>
          </Popup>
        </CircleMarker>
      ))}

      <Recenter center={center} />
    </MapContainer>
  )
}
