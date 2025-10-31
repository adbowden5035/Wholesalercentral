// Mapbox geocoding utilities for location and timezone

export interface LocationData {
  place_name: string
  latitude: number
  longitude: number
  timezone: string
}

export async function geocodeLocation(
  location: string
): Promise<LocationData> {
  const accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN

  if (!accessToken) {
    throw new Error('Mapbox access token not configured')
  }

  try {
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
        location
      )}.json?access_token=${accessToken}&limit=1`
    )

    if (!response.ok) {
      throw new Error('Geocoding failed')
    }

    const data = await response.json()

    if (!data.features || data.features.length === 0) {
      throw new Error('Location not found')
    }

    const feature = data.features[0]
    const [longitude, latitude] = feature.center

    // Get timezone from coordinates
    const timezone = await getTimezoneFromCoordinates(latitude, longitude)

    return {
      place_name: feature.place_name,
      latitude,
      longitude,
      timezone,
    }
  } catch (error) {
    console.error('Geocoding error:', error)
    throw new Error('Failed to geocode location')
  }
}

async function getTimezoneFromCoordinates(
  latitude: number,
  longitude: number
): Promise<string> {
  // Use a timezone API like TimeZoneDB or Google Time Zone API
  // For now, return a simplified timezone based on longitude
  // In production, use a proper timezone API

  try {
    // Example using a free timezone API
    const response = await fetch(
      `https://timeapi.io/api/TimeZone/coordinate?latitude=${latitude}&longitude=${longitude}`
    )

    if (response.ok) {
      const data = await response.json()
      return data.timeZone || 'UTC'
    }
  } catch (error) {
    console.error('Timezone lookup error:', error)
  }

  // Fallback: approximate timezone from longitude
  // -180 to 180 degrees = -12 to +12 hours
  const offsetHours = Math.round(longitude / 15)
  return `UTC${offsetHours >= 0 ? '+' : ''}${offsetHours}`
}

export function validateBirthTime(timeString: string): boolean {
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
  return timeRegex.test(timeString)
}

export function validateBirthDate(dateString: string): boolean {
  const date = new Date(dateString)
  const now = new Date()

  // Check if valid date
  if (isNaN(date.getTime())) return false

  // Check if not in the future
  if (date > now) return false

  // Check if not more than 120 years ago
  const maxAge = new Date()
  maxAge.setFullYear(maxAge.getFullYear() - 120)
  if (date < maxAge) return false

  return true
}
