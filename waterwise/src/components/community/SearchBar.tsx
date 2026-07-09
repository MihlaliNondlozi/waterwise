"use client"

import { Input } from "@/components/ui/input"
import { useSearchLocation } from "@/src/hooks/useSearchLocation"

export default function SearchBar({ onSelect }: { onSelect: (lat: number, lon: number) => void }) {
  const { query, setQuery, results } = useSearchLocation()

  return (
    <div className="relative w-full max-w-md">
      <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search suburb or town" />
      {results.length > 0 && (
        <div className="absolute z-20 mt-1 w-full rounded-md border bg-white dark:bg-gray-800">
          {results.map((r, i) => (
            <button key={i} type="button" className="block w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700" onClick={() => onSelect(r.lat, r.lon)}>
              {r.display_name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
