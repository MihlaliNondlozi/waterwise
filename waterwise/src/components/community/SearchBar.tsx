"use client"

import { useRef } from "react"
import { useSearchLocation } from "@/src/hooks/useSearchLocation"
import type { LatLon } from "@/src/hooks/useLocation"

export default function SearchBar({ onSelect }: { onSelect: (loc: LatLon) => void }) {
  const { query, setQuery, results, loading } = useSearchLocation("")
  const containerRef = useRef<HTMLDivElement | null>(null)

  return (
    <div ref={containerRef} className="w-full">
      <div className="relative">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search suburb or city (e.g. Sandton)"
          className="w-full rounded border px-3 py-2"
        />

        {loading && <div className="absolute right-2 top-2 text-sm text-gray-500">Searching…</div>}
      </div>

      {results && results.length > 0 && (
        <ul className="mt-2 max-h-52 overflow-auto rounded border bg-white p-1 shadow-md">
          {results.map((r) => (
            <li
              key={r.place_id}
              onClick={() => {
                const lat = Number(r.lat)
                const lon = Number(r.lon)
                onSelect({ latitude: lat, longitude: lon })
                setQuery("")
              }}
              className="cursor-pointer rounded px-2 py-2 hover:bg-gray-100"
            >
              <div className="text-sm font-medium">{r.display_name}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
