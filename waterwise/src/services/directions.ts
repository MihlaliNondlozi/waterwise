export function buildDirectionsUrl(lat: number, lon: number, label = "Destination") {
  const isIOS = typeof navigator !== "undefined" && /iPad|iPhone|iPod/.test(navigator.userAgent)
  const dest = `${lat},${lon}`
  if (isIOS) return `https://maps.apple.com/?daddr=${dest}&q=${encodeURIComponent(label)}`
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=driving`
}
