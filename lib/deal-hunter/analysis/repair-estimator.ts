// Repair Cost Estimator
// Estimates rehab costs based on property condition signals

import {
  REPAIR_COSTS_PER_SQFT,
  REPAIR_ITEM_COSTS,
  REPAIR_CONTINGENCY_PERCENTAGE,
  MOTIVATION_KEYWORDS,
} from '../config'
import type {
  MLSListing,
  PropertyCondition,
  RepairEstimate,
  RepairBreakdown,
} from '@/types/deal-hunter'

/**
 * Estimate repair costs for a property
 */
export function estimateRepairs(
  listing: MLSListing,
  yearBuilt?: number
): RepairEstimate {
  const condition = assessCondition(listing)
  const sqft = listing.sqft || 1200 // Default to 1200 sqft if unknown

  // Method 1: Per-sqft estimate based on condition
  const perSqftCosts = REPAIR_COSTS_PER_SQFT[condition]
  const perSqftLow = sqft * perSqftCosts.low
  const perSqftMid = sqft * perSqftCosts.mid
  const perSqftHigh = sqft * perSqftCosts.high

  // Method 2: Itemized estimate based on condition and age
  const breakdown = buildRepairBreakdown(condition, sqft, yearBuilt || listing.year_built)

  const itemizedLow = Object.values(breakdown).reduce((sum, v) => sum + (v || 0), 0)
  const itemizedMid = Math.round(itemizedLow * 1.3)
  const itemizedHigh = Math.round(itemizedLow * 1.7)

  // Blend both methods (60% per-sqft, 40% itemized)
  const low = Math.round(perSqftLow * 0.6 + itemizedLow * 0.4)
  const mid = Math.round(perSqftMid * 0.6 + itemizedMid * 0.4)
  const high = Math.round(perSqftHigh * 0.6 + itemizedHigh * 0.4)

  // Add contingency
  const contingencyMultiplier = 1 + REPAIR_CONTINGENCY_PERCENTAGE / 100
  const finalLow = Math.round(low * contingencyMultiplier)
  const finalMid = Math.round(mid * contingencyMultiplier)
  const finalHigh = Math.round(high * contingencyMultiplier)

  return {
    low: finalLow,
    mid: finalMid,
    high: finalHigh,
    condition,
    breakdown,
    per_sqft: sqft > 0 ? Math.round(finalMid / sqft) : 0,
  }
}

/**
 * Assess property condition from listing data
 */
export function assessCondition(listing: MLSListing): PropertyCondition {
  const description = (listing.listing_description || '').toLowerCase()
  const keywords = listing.condition_keywords || []

  // Severe distress signals
  const severeKeywords = [
    'fire damage', 'water damage', 'mold', 'foundation issues',
    'tear down', 'condemned', 'uninhabitable', 'major repairs',
  ]
  if (severeKeywords.some(k => description.includes(k))) {
    return 'distressed'
  }

  // Poor condition signals
  const poorKeywords = [
    'handyman', 'fixer', 'fixer-upper', 'needs work', 'needs tlc',
    'as-is', 'as is', 'distressed', 'no repairs', 'sold where is',
    'investor special', 'cash only',
  ]
  const poorCount = poorKeywords.filter(k => description.includes(k)).length
  if (poorCount >= 2) return 'poor'
  if (poorCount >= 1) return 'fair'

  // Good condition signals
  const goodKeywords = [
    'renovated', 'remodeled', 'updated', 'upgraded', 'move-in ready',
    'turnkey', 'like new', 'pristine', 'immaculate',
  ]
  if (goodKeywords.some(k => description.includes(k))) return 'good'

  // Excellent condition signals
  const excellentKeywords = [
    'brand new', 'new construction', 'custom built', 'luxury', 'designer',
  ]
  if (excellentKeywords.some(k => description.includes(k))) return 'excellent'

  // Default assessment based on age and other factors
  const age = listing.year_built
    ? new Date().getFullYear() - listing.year_built
    : 30

  if (age <= 5) return 'good'
  if (age <= 15) return 'good'
  if (age <= 30) return 'fair'
  if (age <= 50) return 'fair'
  return 'poor'
}

/**
 * Build itemized repair breakdown based on condition and property age
 */
function buildRepairBreakdown(
  condition: PropertyCondition,
  sqft: number,
  yearBuilt?: number
): RepairBreakdown {
  const age = yearBuilt ? new Date().getFullYear() - yearBuilt : 30
  const breakdown: RepairBreakdown = {}

  // Get cost tier based on condition
  const tier = condition === 'distressed' || condition === 'poor' ? 'high'
    : condition === 'fair' ? 'mid'
    : 'low'

  // Roof: likely needed if old or distressed
  if (condition === 'distressed' || condition === 'poor' || age > 20) {
    breakdown.roof = REPAIR_ITEM_COSTS.roof[tier]
  }

  // HVAC: likely needed if old
  if (condition === 'distressed' || age > 15) {
    breakdown.hvac = REPAIR_ITEM_COSTS.hvac[tier]
  }

  // Plumbing
  if (condition === 'distressed' || condition === 'poor') {
    breakdown.plumbing = REPAIR_ITEM_COSTS.plumbing[tier]
  }

  // Electrical
  if (condition === 'distressed' || (condition === 'poor' && age > 30)) {
    breakdown.electrical = REPAIR_ITEM_COSTS.electrical[tier]
  }

  // Foundation (only for distressed)
  if (condition === 'distressed') {
    breakdown.foundation = REPAIR_ITEM_COSTS.foundation[tier]
  }

  // Interior paint (almost always needed for investment)
  if (condition !== 'excellent') {
    breakdown.interior_paint = REPAIR_ITEM_COSTS.interior_paint[tier]
  }

  // Flooring
  if (condition === 'distressed' || condition === 'poor' || condition === 'fair') {
    breakdown.flooring = REPAIR_ITEM_COSTS.flooring[tier]
  }

  // Kitchen (major cost center)
  if (condition === 'distressed' || condition === 'poor') {
    breakdown.kitchen = REPAIR_ITEM_COSTS.kitchen[tier]
  } else if (condition === 'fair' && age > 20) {
    breakdown.kitchen = REPAIR_ITEM_COSTS.kitchen.low
  }

  // Bathrooms
  if (condition === 'distressed' || condition === 'poor') {
    breakdown.bathrooms = REPAIR_ITEM_COSTS.bathrooms[tier]
  }

  // Windows
  if (condition === 'distressed' || (condition === 'poor' && age > 25)) {
    breakdown.windows = REPAIR_ITEM_COSTS.windows[tier]
  }

  // Exterior
  if (condition === 'distressed' || condition === 'poor') {
    breakdown.exterior = REPAIR_ITEM_COSTS.exterior[tier]
  }

  // Landscaping
  if (condition !== 'excellent' && condition !== 'good') {
    breakdown.landscaping = REPAIR_ITEM_COSTS.landscaping[tier === 'high' ? 'mid' : 'low']
  }

  return breakdown
}
