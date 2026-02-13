// ARV (After Repair Value) Calculator
// Pulls comparable sales and calculates estimated ARV

import { COMP_CONFIG } from '../config'
import type {
  MLSListing,
  CompProperty,
  CompAdjustment,
  ARVResult,
  SimplyRETSProperty,
} from '@/types/deal-hunter'
import { MLSClient } from '../mls/client'

/**
 * Calculate ARV for a subject property using comparable sales
 */
export async function calculateARV(
  subject: MLSListing,
  mlsClient: MLSClient
): Promise<ARVResult> {
  // Step 1: Find comparable sold properties
  const comps = await findComparableSales(subject, mlsClient)

  if (comps.length === 0) {
    // Fallback: use price per sqft from wider area
    return calculateFallbackARV(subject, mlsClient)
  }

  // Step 2: Adjust each comp relative to subject
  const adjustedComps = comps.map(comp => adjustComp(subject, comp))

  // Step 3: Calculate ARV from adjusted comps
  const adjustedPrices = adjustedComps.map(c => c.adjusted_price)
  const medianPrice = calculateMedian(adjustedPrices)
  const avgPrice = adjustedPrices.reduce((a, b) => a + b, 0) / adjustedPrices.length

  // Weight median more heavily than average to reduce outlier impact
  const arv = Math.round(medianPrice * 0.6 + avgPrice * 0.4)

  // Calculate confidence
  const confidence = calculateConfidence(adjustedComps)

  // Calculate price range
  const sortedPrices = [...adjustedPrices].sort((a, b) => a - b)
  const arvLow = sortedPrices[0]
  const arvHigh = sortedPrices[sortedPrices.length - 1]

  const medianPricePerSqft = subject.sqft && subject.sqft > 0
    ? Math.round(arv / subject.sqft)
    : 0

  return {
    arv,
    arv_low: Math.round(arvLow),
    arv_high: Math.round(arvHigh),
    confidence,
    comp_count: adjustedComps.length,
    comps: adjustedComps,
    method: 'comp_analysis',
    median_price_per_sqft: medianPricePerSqft,
  }
}

/**
 * Find comparable sold properties near the subject
 */
async function findComparableSales(
  subject: MLSListing,
  mlsClient: MLSClient
): Promise<CompProperty[]> {
  const subjectSqft = subject.sqft || 0
  const sqftMin = Math.round(subjectSqft * (1 - COMP_CONFIG.sqftTolerancePercent / 100))
  const sqftMax = Math.round(subjectSqft * (1 + COMP_CONFIG.sqftTolerancePercent / 100))

  // Search for recently sold properties in the same area
  const soldListings = await mlsClient.searchSoldProperties({
    postalCodes: [subject.zip_code],
    minBedrooms: (subject.bedrooms || 3) - COMP_CONFIG.bedroomTolerance,
    maxBedrooms: (subject.bedrooms || 3) + COMP_CONFIG.bedroomTolerance,
    minBathrooms: (subject.bathrooms || 2) - COMP_CONFIG.bathroomTolerance,
    maxBathrooms: (subject.bathrooms || 2) + COMP_CONFIG.bathroomTolerance,
    minArea: sqftMin > 0 ? sqftMin : undefined,
    maxArea: sqftMax > 0 ? sqftMax : undefined,
    limit: 20,
  })

  // Convert to CompProperty format and calculate distance/similarity
  const comps: CompProperty[] = soldListings
    .filter(sold => sold.mlsId !== subject.mls_id)
    .map(sold => rawToComp(subject, sold))
    .filter(comp => comp.distance_miles <= COMP_CONFIG.maxRadiusMiles)
    .sort((a, b) => b.similarity_score - a.similarity_score)
    .slice(0, COMP_CONFIG.maxComps)

  // If not enough comps, widen the search
  if (comps.length < COMP_CONFIG.minComps) {
    const widerSearch = await mlsClient.searchSoldProperties({
      cities: [subject.city],
      minBedrooms: (subject.bedrooms || 3) - COMP_CONFIG.bedroomTolerance,
      maxBedrooms: (subject.bedrooms || 3) + COMP_CONFIG.bedroomTolerance,
      limit: 20,
    })

    const additionalComps = widerSearch
      .filter(sold =>
        sold.mlsId !== subject.mls_id &&
        !comps.some(c => c.mls_id === sold.mlsId)
      )
      .map(sold => rawToComp(subject, sold))
      .filter(comp => comp.distance_miles <= COMP_CONFIG.fallbackRadiusMiles)
      .sort((a, b) => b.similarity_score - a.similarity_score)

    comps.push(...additionalComps)
  }

  return comps.slice(0, COMP_CONFIG.maxComps)
}

/**
 * Convert raw MLS sold data to CompProperty with distance and similarity
 */
function rawToComp(subject: MLSListing, sold: SimplyRETSProperty): CompProperty {
  const distance = calculateDistance(
    subject.latitude || 0,
    subject.longitude || 0,
    sold.geo?.lat || 0,
    sold.geo?.lng || 0
  )

  const similarity = calculateSimilarity(subject, sold)

  return {
    mls_id: sold.mlsId,
    address: sold.address?.full || '',
    city: sold.address?.city || '',
    state: sold.address?.state || '',
    zip_code: sold.address?.postalCode || '',
    sale_price: sold.listPrice || 0, // For closed listings, listPrice = sale price in SimplyRETS
    sale_date: sold.listDate || '',
    bedrooms: sold.property?.bedrooms || 0,
    bathrooms: sold.property?.bathrooms || 0,
    sqft: sold.property?.area || 0,
    year_built: sold.property?.yearBuilt,
    distance_miles: Math.round(distance * 100) / 100,
    price_per_sqft: sold.property?.area
      ? Math.round(sold.listPrice / sold.property.area)
      : 0,
    similarity_score: similarity,
    adjustments: [],
    adjusted_price: sold.listPrice || 0,
  }
}

/**
 * Adjust a comp's price relative to the subject property
 */
function adjustComp(subject: MLSListing, comp: CompProperty): CompProperty {
  const adjustments: CompAdjustment[] = []
  let adjustedPrice = comp.sale_price

  // Bedroom adjustment
  const bedroomDiff = (subject.bedrooms || 0) - comp.bedrooms
  if (bedroomDiff !== 0) {
    const amount = bedroomDiff * COMP_CONFIG.adjustments.perBedroom
    adjustments.push({
      factor: 'bedrooms',
      description: `Subject has ${Math.abs(bedroomDiff)} ${bedroomDiff > 0 ? 'more' : 'fewer'} bedroom(s)`,
      amount,
    })
    adjustedPrice += amount
  }

  // Bathroom adjustment
  const bathroomDiff = (subject.bathrooms || 0) - comp.bathrooms
  if (bathroomDiff !== 0) {
    const amount = bathroomDiff * COMP_CONFIG.adjustments.perBathroom
    adjustments.push({
      factor: 'bathrooms',
      description: `Subject has ${Math.abs(bathroomDiff)} ${bathroomDiff > 0 ? 'more' : 'fewer'} bathroom(s)`,
      amount,
    })
    adjustedPrice += amount
  }

  // Square footage adjustment
  const sqftDiff = (subject.sqft || 0) - comp.sqft
  if (Math.abs(sqftDiff) > 50) {
    const amount = sqftDiff * COMP_CONFIG.adjustments.perSqft
    adjustments.push({
      factor: 'sqft',
      description: `Subject is ${Math.abs(sqftDiff)} sqft ${sqftDiff > 0 ? 'larger' : 'smaller'}`,
      amount,
    })
    adjustedPrice += amount
  }

  // Year built adjustment
  if (subject.year_built && comp.year_built) {
    const yearDiff = subject.year_built - comp.year_built
    if (Math.abs(yearDiff) > 5) {
      const amount = yearDiff * COMP_CONFIG.adjustments.perYearBuilt
      adjustments.push({
        factor: 'year_built',
        description: `Subject built ${Math.abs(yearDiff)} years ${yearDiff > 0 ? 'newer' : 'older'}`,
        amount,
      })
      adjustedPrice += amount
    }
  }

  // Garage adjustment
  const garageDiff = (subject.garage_spaces || 0) - (comp.year_built ? 1 : 0)
  if (garageDiff > 0) {
    const amount = garageDiff * COMP_CONFIG.adjustments.perGarageSpace
    adjustments.push({
      factor: 'garage',
      description: `Subject has ${garageDiff} more garage space(s)`,
      amount,
    })
    adjustedPrice += amount
  }

  return {
    ...comp,
    adjustments,
    adjusted_price: Math.round(Math.max(adjustedPrice, 0)),
  }
}

/**
 * Calculate ARV fallback using price per sqft method
 */
async function calculateFallbackARV(
  subject: MLSListing,
  mlsClient: MLSClient
): Promise<ARVResult> {
  // Get any recent sales in the area
  const soldListings = await mlsClient.searchSoldProperties({
    postalCodes: [subject.zip_code],
    limit: 20,
  })

  if (soldListings.length === 0) {
    // Last resort: estimate from list price with market adjustment
    const estimatedARV = Math.round(subject.list_price * 1.15)
    return {
      arv: estimatedARV,
      arv_low: Math.round(estimatedARV * 0.9),
      arv_high: Math.round(estimatedARV * 1.1),
      confidence: 20,
      comp_count: 0,
      comps: [],
      method: 'price_per_sqft',
      median_price_per_sqft: 0,
    }
  }

  // Calculate median price per sqft from area sales
  const pricesPerSqft = soldListings
    .filter(s => s.property?.area && s.property.area > 0)
    .map(s => s.listPrice / s.property.area)

  const medianPpsf = calculateMedian(pricesPerSqft)
  const subjectSqft = subject.sqft || 0

  const arv = subjectSqft > 0
    ? Math.round(medianPpsf * subjectSqft)
    : Math.round(subject.list_price * 1.15)

  return {
    arv,
    arv_low: Math.round(arv * 0.9),
    arv_high: Math.round(arv * 1.1),
    confidence: 40,
    comp_count: soldListings.length,
    comps: [],
    method: 'price_per_sqft',
    median_price_per_sqft: Math.round(medianPpsf),
  }
}

/**
 * Calculate similarity score between subject and potential comp (0-100)
 */
function calculateSimilarity(subject: MLSListing, comp: SimplyRETSProperty): number {
  let score = 100

  // Bedroom difference (major factor)
  const bedDiff = Math.abs((subject.bedrooms || 0) - (comp.property?.bedrooms || 0))
  score -= bedDiff * 15

  // Bathroom difference
  const bathDiff = Math.abs((subject.bathrooms || 0) - (comp.property?.bathrooms || 0))
  score -= bathDiff * 10

  // Square footage difference
  const subjectSqft = subject.sqft || 0
  const compSqft = comp.property?.area || 0
  if (subjectSqft > 0 && compSqft > 0) {
    const sqftDiffPct = Math.abs(subjectSqft - compSqft) / subjectSqft * 100
    score -= Math.min(sqftDiffPct, 30)
  }

  // Year built difference
  if (subject.year_built && comp.property?.yearBuilt) {
    const yearDiff = Math.abs(subject.year_built - comp.property.yearBuilt)
    score -= Math.min(yearDiff, 20)
  }

  // Same zip code bonus
  if (subject.zip_code === comp.address?.postalCode) {
    score += 5
  }

  return Math.max(Math.round(score), 0)
}

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
function calculateDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 999

  const R = 3958.8 // Earth's radius in miles
  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}

/**
 * Calculate confidence score based on comp quality
 */
function calculateConfidence(comps: CompProperty[]): number {
  if (comps.length === 0) return 0

  let confidence = 0

  // More comps = higher confidence
  if (comps.length >= 5) confidence += 40
  else if (comps.length >= 3) confidence += 30
  else confidence += 15

  // Average similarity score
  const avgSimilarity = comps.reduce((sum, c) => sum + c.similarity_score, 0) / comps.length
  confidence += (avgSimilarity / 100) * 30

  // Close distance = higher confidence
  const avgDistance = comps.reduce((sum, c) => sum + c.distance_miles, 0) / comps.length
  if (avgDistance <= 0.5) confidence += 20
  else if (avgDistance <= 1.0) confidence += 15
  else if (avgDistance <= 2.0) confidence += 10
  else confidence += 5

  // Low price variance = higher confidence
  const prices = comps.map(c => c.adjusted_price)
  const mean = prices.reduce((a, b) => a + b, 0) / prices.length
  const variance = prices.reduce((sum, p) => sum + Math.pow(p - mean, 2), 0) / prices.length
  const coeffOfVariation = Math.sqrt(variance) / mean
  if (coeffOfVariation <= 0.1) confidence += 10
  else if (coeffOfVariation <= 0.2) confidence += 5

  return Math.min(Math.round(confidence), 100)
}

/**
 * Calculate median of an array of numbers
 */
function calculateMedian(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2
}
