export async function nominatimSearch(q: string, signal?: AbortSignal) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=8&q=${encodeURIComponent(q)}`
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error("Nominatim search failed")
  const data = await res.json()
  return data.map((d: any) => ({ display_name: d.display_name, lat: Number(d.lat), lon: Number(d.lon) }))
}
