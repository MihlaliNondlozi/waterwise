"use client"

import { Marker, Popup } from "react-leaflet"
import type { Service } from "@/src/types/Service"

export default function ServiceMarker({ service }: { service: Service }) {
  return (
    <Marker position={[service.coordinates.latitude, service.coordinates.longitude]}>
      <Popup>
        <div>
          <strong>{service.name}</strong>
          <div className="text-sm">{service.address}</div>
        </div>
      </Popup>
    </Marker>
  )
}
