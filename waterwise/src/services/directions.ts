function isIOS() {
  if (typeof navigator === "undefined") return false
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
}

function isAndroid() {
  if (typeof navigator === "undefined") return false
  return /Android/.test(navigator.userAgent)
}

export function buildDirectionsUrl(lat: number, lon: number, name?: string) {
  const label = name ? encodeURIComponent(name) : undefined

  // iOS -> Apple Maps
  if (isIOS()) {
    // use Apple Maps http URL which opens the app on iOS
    const q = label ? `&q=${label}` : ""
    return `https://maps.apple.com/?ll=${lat},${lon}${q}`
  }

  // Android -> Google Maps (app) via intent-like URI
  if (isAndroid()) {
    // Try google.navigation scheme first
    return `google.navigation:q=${lat},${lon}`
  }

  // Fallback to Google Maps web
  if (label) {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}&query_place_id=${label}`
  }
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`
}

