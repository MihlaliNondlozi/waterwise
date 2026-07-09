"use client"

import { useEffect, useState, useCallback } from "react"

export type LatLon = { latitude: number; longitude: number }

export function useLocation() {
  const [location, setLocation] = useState<LatLon | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const request = useCallback(() => {
    setLoading(true)
    setError(null)
    if (!navigator.geolocation) {
      setError("Geolocation not supported")
      setLoading(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude })
        setLoading(false)
      },
      (e) => {
        setError(e.message)
        setLoading(false)
      },
      { enableHighAccuracy: true, maximumAge: 60_000 }
    )
  }, [])

  useEffect(() => {
    request()
  }, [request])

  return { location, loading, error, request, setLocation }
}
