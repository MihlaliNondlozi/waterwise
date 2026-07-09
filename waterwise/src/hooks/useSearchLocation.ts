import { useEffect, useRef, useState } from "react"
import { nominatimSearch } from "@/src/services/nominatim"

export function useSearchLocation() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const ctrlRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!query) {
      setResults([])
      return
    }
    setLoading(true)
    ctrlRef.current?.abort()
    const ctrl = new AbortController()
    ctrlRef.current = ctrl
    const id = setTimeout(() => {
      nominatimSearch(query, ctrl.signal)
        .then((r) => setResults(r))
        .catch(() => setResults([]))
        .finally(() => setLoading(false))
    }, 350)

    return () => {
      clearTimeout(id)
      ctrl.abort()
    }
  }, [query])

  return { query, setQuery, results, loading }
}
