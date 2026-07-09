"use client"

import { useEffect, useState, useCallback } from "react"

export type LatLon = { latitude: number; longitude: number }

export function useLocation() {
  const [location, setLocation] = useState<LatLon | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [permissionGranted, setPermissionGranted] = useState(false)
  const [permissionDenied, setPermissionDenied] = useState(false)

  const handleSuccess = (pos: GeolocationPosition) => {
    setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude })
    setLoading(false)
    setPermissionGranted(true)
    setPermissionDenied(false)
    setError(null)
  }

  const handleError = (e: GeolocationPositionError) => {
    setError(e.message)
    setLoading(false)
    if (e.code === 1) {
      setPermissionDenied(true)
      setPermissionGranted(false)
    }
  }

  const request = useCallback(() => {
    setLoading(true)
    setError(null)
    if (!navigator.geolocation) {
      setError("Geolocation not supported")
      setLoading(false)
      return
    }
    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, { enableHighAccuracy: true, maximumAge: 60_000 })
  }, [])

  useEffect(() => {
    // Try to read permission state if available, but still request location once.
    if ((navigator as any).permissions && (navigator as any).permissions.query) {
      try {
        ;(navigator as any).permissions.query({ name: "geolocation" }).then((p: any) => {
          if (p.state === "granted") setPermissionGranted(true)
          if (p.state === "denied") setPermissionDenied(true)
          p.onchange = () => {
            if (p.state === "granted") setPermissionGranted(true)
            if (p.state === "denied") setPermissionDenied(true)
          }
        })
      } catch (e) {
        // ignore
      }
    }

    request()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { location, loading, error, permissionGranted, permissionDenied, request, setLocation }
}
