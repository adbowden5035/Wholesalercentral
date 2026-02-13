// Wholesale Deal Filtering Engine
// Applies user's criteria to MLS listings to find potential deals

import type { MLSListing, ScannerSettings, PropertyRadarData } from '@/types/deal-hunter'
import { extractConditionKeywords, hasGoodConditionSignals, calculatePriceDrop } from '../mls/normalize'

export interface FilterResult {
  listing: MLSListing
  passed: boolean
  matchedCriteria: string[]
  failedCriteria: string[]
  motivationScore: number
}

/**
 * Main filtering engine — applies wholesale criteria to listings
 */
export function filterListings(
  listings: MLSListing[],
  settings: ScannerSettings
): FilterResult[] {
  return listings.map(listing => filterSingleListing(listing, settings))
}

/**
 * Filter a single listing against scanner settings
 */
export function filterSingleListing(
  listing: MLSListing,
  settings: ScannerSettings
): FilterResult {
  const matchedCriteria: string[] = []
  const failedCriteria: string[] = []

  // --- Property Type ---
  if (settings.property_types.length > 0) {
    if (settings.property_types.includes(listing.property_type)) {
      matchedCriteria.push('property_type')
    } else {
      failedCriteria.push('property_type')
    }
  }

  // --- Location ---
  const locationMatch = checkLocationMatch(listing, settings)
  if (locationMatch) {
    matchedCriteria.push('location')
  } else {
    failedCriteria.push('location')
  }

  // --- Price Range ---
  if (settings.max_price && listing.list_price > settings.max_price) {
    failedCriteria.push('max_price')
  } else if (settings.min_price && listing.list_price < settings.min_price) {
    failedCriteria.push('min_price')
  } else {
    matchedCriteria.push('price_range')
  }

  // --- Price Per Sqft ---
  if (settings.max_price_per_sqft && listing.price_per_sqft) {
    if (listing.price_per_sqft <= settings.max_price_per_sqft) {
      matchedCriteria.push('price_per_sqft')
    } else {
      failedCriteria.push('price_per_sqft')
    }
  }

  // --- Bedrooms ---
  if (listing.bedrooms !== undefined) {
    if (settings.min_bedrooms && listing.bedrooms < settings.min_bedrooms) {
      failedCriteria.push('min_bedrooms')
    } else if (settings.max_bedrooms && listing.bedrooms > settings.max_bedrooms) {
      failedCriteria.push('max_bedrooms')
    } else {
      matchedCriteria.push('bedrooms')
    }
  }

  // --- Bathrooms ---
  if (listing.bathrooms !== undefined) {
    if (settings.min_bathrooms && listing.bathrooms < settings.min_bathrooms) {
      failedCriteria.push('min_bathrooms')
    } else if (settings.max_bathrooms && listing.bathrooms > settings.max_bathrooms) {
      failedCriteria.push('max_bathrooms')
    } else {
      matchedCriteria.push('bathrooms')
    }
  }

  // --- Square Footage ---
  if (listing.sqft) {
    if (settings.min_sqft && listing.sqft < settings.min_sqft) {
      failedCriteria.push('min_sqft')
    } else if (settings.max_sqft && listing.sqft > settings.max_sqft) {
      failedCriteria.push('max_sqft')
    } else {
      matchedCriteria.push('sqft')
    }
  }

  // --- Year Built ---
  if (listing.year_built) {
    if (settings.min_year_built && listing.year_built < settings.min_year_built) {
      failedCriteria.push('min_year_built')
    } else if (settings.max_year_built && listing.year_built > settings.max_year_built) {
      failedCriteria.push('max_year_built')
    } else {
      matchedCriteria.push('year_built')
    }
  }

  // --- Days on Market ---
  if (settings.min_dom && listing.dom < settings.min_dom) {
    failedCriteria.push('min_dom')
  } else if (settings.max_dom && listing.dom > settings.max_dom) {
    failedCriteria.push('max_dom')
  } else if (settings.min_dom || settings.max_dom) {
    matchedCriteria.push('dom')
  }

  // --- Price Drop ---
  if (settings.price_drop_percentage && listing.original_list_price) {
    const dropPct = calculatePriceDrop(listing.original_list_price, listing.list_price)
    if (dropPct >= settings.price_drop_percentage) {
      matchedCriteria.push('price_drop')
    }
  }

  // --- Motivation / Condition Keywords ---
  const motivationScore = calculateMotivationScore(listing, settings.keywords)
  if (motivationScore > 0) {
    matchedCriteria.push('motivation_keywords')
  }

  // Determine if listing passes (must not fail on hard criteria)
  const hardFailures = ['property_type', 'location', 'max_price', 'min_price']
  const hasHardFailure = failedCriteria.some(c => hardFailures.includes(c))
  const passed = !hasHardFailure

  return {
    listing,
    passed,
    matchedCriteria,
    failedCriteria,
    motivationScore,
  }
}

/**
 * Check if listing matches target location criteria
 */
function checkLocationMatch(listing: MLSListing, settings: ScannerSettings): boolean {
  // If no location criteria set, everything matches
  if (
    settings.target_markets.length === 0 &&
    settings.target_zip_codes.length === 0 &&
    settings.target_counties.length === 0
  ) {
    return true
  }

  // Check zip codes
  if (settings.target_zip_codes.length > 0) {
    if (settings.target_zip_codes.includes(listing.zip_code)) return true
  }

  // Check cities (target_markets)
  if (settings.target_markets.length > 0) {
    const listingCity = listing.city.toLowerCase()
    if (settings.target_markets.some(m => m.toLowerCase() === listingCity)) return true
  }

  // Check counties
  if (settings.target_counties.length > 0 && listing.county) {
    const listingCounty = listing.county.toLowerCase()
    if (settings.target_counties.some(c => c.toLowerCase() === listingCounty)) return true
  }

  return false
}

/**
 * Calculate a motivation score (0-100) based on listing keywords and signals
 */
export function calculateMotivationScore(
  listing: MLSListing,
  targetKeywords: string[]
): number {
  let score = 0
  const description = listing.listing_description?.toLowerCase() || ''

  // Keyword matches from listing description
  const keywords = targetKeywords.length > 0
    ? targetKeywords
    : listing.condition_keywords

  let keywordHits = 0
  for (const keyword of keywords) {
    if (description.includes(keyword.toLowerCase())) {
      keywordHits++
    }
  }

  // Each keyword hit adds points, diminishing returns
  score += Math.min(keywordHits * 10, 40)

  // Price drop signals motivation
  if (listing.original_list_price && listing.list_price < listing.original_list_price) {
    const dropPct = calculatePriceDrop(listing.original_list_price, listing.list_price)
    if (dropPct >= 20) score += 20
    else if (dropPct >= 10) score += 15
    else if (dropPct >= 5) score += 10
    else score += 5
  }

  // High DOM signals motivation
  if (listing.dom >= 180) score += 20
  else if (listing.dom >= 120) score += 15
  else if (listing.dom >= 60) score += 10
  else if (listing.dom >= 30) score += 5

  // Low photo count can indicate distress
  if (listing.photo_count === 0) score += 10
  else if (listing.photo_count <= 3) score += 5

  // Good condition keywords reduce motivation score
  if (hasGoodConditionSignals(listing.listing_description || '')) {
    score = Math.max(0, score - 20)
  }

  return Math.min(score, 100)
}

/**
 * Apply PropertyRadar filters to enrich filtering
 */
export function applyPropertyRadarFilters(
  listing: MLSListing,
  prData: PropertyRadarData,
  settings: ScannerSettings
): { passed: boolean; matchedCriteria: string[]; failedCriteria: string[] } {
  const matchedCriteria: string[] = []
  const failedCriteria: string[] = []

  // Absentee owner filter
  if (settings.absentee_owner_only && !prData.absentee_owner) {
    failedCriteria.push('absentee_owner')
  } else if (prData.absentee_owner) {
    matchedCriteria.push('absentee_owner')
  }

  // Out-of-state owner filter
  if (settings.out_of_state_owner && !prData.out_of_state_owner) {
    failedCriteria.push('out_of_state_owner')
  } else if (prData.out_of_state_owner) {
    matchedCriteria.push('out_of_state_owner')
  }

  // Corporate owned filter
  if (settings.corporate_owned && !prData.corporate_owned) {
    failedCriteria.push('corporate_owned')
  } else if (prData.corporate_owned) {
    matchedCriteria.push('corporate_owned')
  }

  // Tax delinquent filter
  if (settings.tax_delinquent && !prData.tax_delinquent) {
    failedCriteria.push('tax_delinquent')
  } else if (prData.tax_delinquent) {
    matchedCriteria.push('tax_delinquent')
  }

  // Pre-foreclosure filter
  if (settings.pre_foreclosure) {
    const inForeclosure = prData.foreclosure_status &&
      prData.foreclosure_status !== 'none' &&
      prData.foreclosure_status !== ''
    if (!inForeclosure) {
      failedCriteria.push('pre_foreclosure')
    } else {
      matchedCriteria.push('pre_foreclosure')
    }
  }

  // High equity filter
  if (settings.high_equity && prData.equity_percentage !== undefined) {
    if (prData.equity_percentage >= settings.min_equity_percentage) {
      matchedCriteria.push('high_equity')
    } else {
      failedCriteria.push('high_equity')
    }
  }

  // Mortgage age filter
  if (settings.min_mortgage_age_years && prData.years_owned !== undefined) {
    if (prData.years_owned >= settings.min_mortgage_age_years) {
      matchedCriteria.push('mortgage_age')
    } else {
      failedCriteria.push('mortgage_age')
    }
  }

  // Owner-occupied filter
  if (settings.owner_occupied_only && !prData.owner_occupied) {
    failedCriteria.push('owner_occupied')
  }

  const passed = failedCriteria.length === 0
  return { passed, matchedCriteria, failedCriteria }
}

/**
 * Collect distress signals from both MLS and PropertyRadar data
 */
export function collectDistressSignals(
  listing: MLSListing,
  prData?: PropertyRadarData
): string[] {
  const signals: string[] = []

  // MLS-based signals
  if (listing.condition_keywords.length > 0) {
    signals.push(...listing.condition_keywords.map(k => `keyword: ${k}`))
  }

  if (listing.dom >= 90) signals.push(`high DOM: ${listing.dom} days`)

  if (listing.original_list_price && listing.list_price < listing.original_list_price) {
    const dropPct = calculatePriceDrop(listing.original_list_price, listing.list_price)
    if (dropPct >= 5) signals.push(`price reduced ${dropPct.toFixed(1)}%`)
  }

  if (listing.photo_count === 0) signals.push('no photos')

  // PropertyRadar-based signals
  if (prData) {
    if (prData.absentee_owner) signals.push('absentee owner')
    if (prData.out_of_state_owner) signals.push('out-of-state owner')
    if (prData.tax_delinquent) signals.push('tax delinquent')
    if (prData.foreclosure_status && prData.foreclosure_status !== 'none') {
      signals.push(`foreclosure: ${prData.foreclosure_status}`)
    }
    if (prData.lis_pendens) signals.push('lis pendens')
    if (prData.bankruptcy) signals.push('bankruptcy')
    if (prData.probate) signals.push('probate')
    if (prData.divorce) signals.push('divorce')
    if (prData.corporate_owned) signals.push('corporate owned')
    if (prData.years_owned && prData.years_owned >= 15) {
      signals.push(`long-term owner: ${prData.years_owned.toFixed(0)} years`)
    }
    if (prData.equity_percentage && prData.equity_percentage >= 50) {
      signals.push(`high equity: ${prData.equity_percentage.toFixed(0)}%`)
    }
  }

  return signals
}
