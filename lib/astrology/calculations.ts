// Astrology calculation utilities
// Note: For production, you'd integrate with a proper astrology API like AstroAPI or Kerykeion

export interface AstrologyData {
  sun_sign: string
  moon_sign: string
  rising_sign: string
  planets: {
    mercury: string
    venus: string
    mars: string
    jupiter: string
    saturn: string
  }
  houses: Record<number, string>
}

const ZODIAC_SIGNS = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
]

function getSunSign(month: number, day: number): string {
  const dates = [
    { sign: 'Capricorn', start: [12, 22], end: [1, 19] },
    { sign: 'Aquarius', start: [1, 20], end: [2, 18] },
    { sign: 'Pisces', start: [2, 19], end: [3, 20] },
    { sign: 'Aries', start: [3, 21], end: [4, 19] },
    { sign: 'Taurus', start: [4, 20], end: [5, 20] },
    { sign: 'Gemini', start: [5, 21], end: [6, 20] },
    { sign: 'Cancer', start: [6, 21], end: [7, 22] },
    { sign: 'Leo', start: [7, 23], end: [8, 22] },
    { sign: 'Virgo', start: [8, 23], end: [9, 22] },
    { sign: 'Libra', start: [9, 23], end: [10, 22] },
    { sign: 'Scorpio', start: [10, 23], end: [11, 21] },
    { sign: 'Sagittarius', start: [11, 22], end: [12, 21] },
  ]

  for (const { sign, start, end } of dates) {
    const [startMonth, startDay] = start
    const [endMonth, endDay] = end

    if (
      (month === startMonth && day >= startDay) ||
      (month === endMonth && day <= endDay)
    ) {
      return sign
    }
  }

  return 'Capricorn' // Default fallback
}

// Simplified calculation - in production, use proper ephemeris data
function calculateMoonSign(birthDate: Date): string {
  // Moon moves ~13 degrees per day through zodiac
  // This is a simplified approximation
  const dayOfYear = Math.floor(
    (birthDate.getTime() - new Date(birthDate.getFullYear(), 0, 0).getTime()) / 86400000
  )
  const moonPosition = (dayOfYear * 13) % 360
  const signIndex = Math.floor(moonPosition / 30)
  return ZODIAC_SIGNS[signIndex]
}

// Simplified calculation - in production, use proper ephemeris data
function calculateRisingSign(birthDate: Date, birthTime: string, latitude: number): string {
  // Rising sign changes approximately every 2 hours
  // This is a very simplified approximation
  const [hours, minutes] = birthTime.split(':').map(Number)
  const totalMinutes = hours * 60 + minutes
  const signIndex = Math.floor((totalMinutes / 120) % 12)
  return ZODIAC_SIGNS[signIndex]
}

export function calculateAstrologyData(
  birthDate: string,
  birthTime: string,
  latitude: number,
  longitude: number
): AstrologyData {
  const date = new Date(birthDate)
  const month = date.getMonth() + 1
  const day = date.getDate()

  const sunSign = getSunSign(month, day)
  const moonSign = calculateMoonSign(date)
  const risingSign = calculateRisingSign(date, birthTime, latitude)

  // Simplified planetary positions
  // In production, calculate using proper ephemeris
  const planets = {
    mercury: ZODIAC_SIGNS[Math.floor(Math.random() * 12)],
    venus: ZODIAC_SIGNS[Math.floor(Math.random() * 12)],
    mars: ZODIAC_SIGNS[Math.floor(Math.random() * 12)],
    jupiter: ZODIAC_SIGNS[Math.floor(Math.random() * 12)],
    saturn: ZODIAC_SIGNS[Math.floor(Math.random() * 12)],
  }

  // Simplified house system
  const houses: Record<number, string> = {}
  for (let i = 1; i <= 12; i++) {
    const signIndex = (ZODIAC_SIGNS.indexOf(risingSign) + i - 1) % 12
    houses[i] = ZODIAC_SIGNS[signIndex]
  }

  return {
    sun_sign: sunSign,
    moon_sign: moonSign,
    rising_sign: risingSign,
    planets,
    houses,
  }
}

// Note for production: Replace these simplified calculations with:
// 1. Swiss Ephemeris library
// 2. AstroAPI (https://astroapi.com)
// 3. Kerykeion Python library via API
// 4. Or similar professional astrology calculation service
