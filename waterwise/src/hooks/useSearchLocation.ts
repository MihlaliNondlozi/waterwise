"use client"

import { useEffect, useRef, useState } from "react"

export type NominatimResult = {
  place_id: number
  display_name: string
  lat: string
  lon: string
  address?: Record<string, string>
}

export function useSearchLocation(initial = "") {
  const [query, setQuery] = useState(initial)
  const [results, setResults] = useState<NominatimResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!query || query.length < 2) {
      setResults([])
      setLoading(false)
      setError(null)
      return
    }

    setLoading(true)
    setError(null)
    if (timerRef.current) window.clearTimeout(timerRef.current)

    timerRef.current = window.setTimeout(() => {
      abortRef.current?.abort()
      const ctrl = new AbortController()
      abortRef.current = ctrl

      const q = encodeURIComponent(query)
      const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&q=${q}`

      fetch(url, { signal: ctrl.signal, headers: { Accept: "application/json" } })
        .then((r) => {
          if (!r.ok) throw new Error("Nominatim error")
          return r.json()
        })
        .then((data) => {
          setResults(Array.isArray(data) ? data : [])
        })
        .catch((e) => {
          if (e.name !== "AbortError") setError(e.message || "Search failed")
        })
        .finally(() => setLoading(false))
    }, 400)

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
      abortRef.current?.abort()
    }
  }, [query])

  return { query, setQuery, results, loading, error, clear: () => setResults([]) }
}
