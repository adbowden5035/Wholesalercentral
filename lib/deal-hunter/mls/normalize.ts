// MLS Data Normalization Utilities

import { PROPERTY_TYPE_MAP, MOTIVATION_KEYWORDS, GOOD_CONDITION_KEYWORDS } from '../config'

/**
 * Normalize property type string to our standard types
 */
export function normalizePropertyType(type: string, subType?: string): string {
  const combined = `${type} ${subType || ''}`.toLowerCase().trim()

  for (const [key, value] of Object.entries(PROPERTY_TYPE_MAP)) {
    if (combined.includes(key.toLowerCase())) {
      return value
    }
  }

  return 'other'
}

/**
 * Extract motivation/condition keywords from listing description
 */
export function extractConditionKeywords(description: string): string[] {
  if (!description) return []

  const lowerDesc = description.toLowerCase()
  const found: string[] = []

  for (const keyword of MOTIVATION_KEYWORDS) {
    if (lowerDesc.includes(keyword.toLowerCase())) {
      found.push(keyword)
    }
  }

  return [...new Set(found)]
}

/**
 * Check if description indicates good condition (not a wholesale target)
 */
export function hasGoodConditionSignals(description: string): boolean {
  if (!description) return false

  const lowerDesc = description.toLowerCase()

  for (const keyword of GOOD_CONDITION_KEYWORDS) {
    if (lowerDesc.includes(keyword.toLowerCase())) {
      return true
    }
  }

  return false
}

/**
 * Calculate price drop percentage from original to current
 */
export function calculatePriceDrop(originalPrice: number, currentPrice: number): number {
  if (!originalPrice || originalPrice <= 0) return 0
  const drop = ((originalPrice - currentPrice) / originalPrice) * 100
  return Math.round(drop * 100) / 100
}

/**
 * Normalize address for matching across data sources
 */
export function normalizeAddress(address: string): string {
  return address
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\./g, '')
    .replace(/,/g, '')
    .replace(/\bst\b/g, 'street')
    .replace(/\bave\b/g, 'avenue')
    .replace(/\bblvd\b/g, 'boulevard')
    .replace(/\bdr\b/g, 'drive')
    .replace(/\bln\b/g, 'lane')
    .replace(/\bct\b/g, 'court')
    .replace(/\bpl\b/g, 'place')
    .replace(/\brd\b/g, 'road')
    .replace(/\bcir\b/g, 'circle')
    .replace(/\bpkwy\b/g, 'parkway')
    .replace(/\bapt\b/g, 'apartment')
    .replace(/\bste\b/g, 'suite')
    .replace(/\bunit\b/g, 'unit')
    .replace(/#/g, '')
}

/**
 * Check if two addresses likely refer to the same property
 */
export function addressesMatch(addr1: string, addr2: string): boolean {
  return normalizeAddress(addr1) === normalizeAddress(addr2)
}
