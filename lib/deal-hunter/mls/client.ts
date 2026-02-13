// SimplyRETS MLS API Client

import { MLS_CONFIG } from '../config'
import type { SimplyRETSProperty, MLSListing, PriceChange } from '@/types/deal-hunter'
import { normalizePropertyType, extractConditionKeywords } from './normalize'

export class MLSClient {
  private baseUrl: string
  private authHeader: string
  private requestCount = 0
  private lastRequestTime = 0

  constructor() {
    this.baseUrl = MLS_CONFIG.baseUrl
    this.authHeader = 'Basic ' + Buffer.from(
      `${MLS_CONFIG.apiKey}:${MLS_CONFIG.apiSecret}`
    ).toString('base64')
  }

  /**
   * Rate-limited fetch wrapper
   */
  private async fetchWithRateLimit(url: string): Promise<Response> {
    const now = Date.now()
    const timeSinceLastRequest = now - this.lastRequestTime

    if (timeSinceLastRequest < MLS_CONFIG.requestDelayMs) {
      await new Promise(resolve =>
        setTimeout(resolve, MLS_CONFIG.requestDelayMs - timeSinceLastRequest)
      )
    }

    this.lastRequestTime = Date.now()
    this.requestCount++

    const response = await fetch(url, {
      headers: {
        'Authorization': this.authHeader,
        'Accept': 'application/json',
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(
        `MLS API error ${response.status}: ${errorText}`
      )
    }

    return response
  }

  /**
   * Search active listings with filters
   */
  async searchListings(params: {
    cities?: string[]
    postalCodes?: string[]
    counties?: string[]
    minPrice?: number
    maxPrice?: number
    type?: string[]
    minBedrooms?: number
    maxBedrooms?: number
    minBathrooms?: number
    maxBathrooms?: number
    minArea?: number
    maxArea?: number
    status?: string[]
    limit?: number
    offset?: number
    lastId?: string
    sort?: string
  }): Promise<SimplyRETSProperty[]> {
    const searchParams = new URLSearchParams()

    if (params.cities?.length) {
      params.cities.forEach(city => searchParams.append('cities', city))
    }
    if (params.postalCodes?.length) {
      params.postalCodes.forEach(zip => searchParams.append('postalCodes', zip))
    }
    if (params.counties?.length) {
      params.counties.forEach(county => searchParams.append('counties', county))
    }
    if (params.minPrice !== undefined) searchParams.set('minprice', String(params.minPrice))
    if (params.maxPrice !== undefined) searchParams.set('maxprice', String(params.maxPrice))
    if (params.type?.length) {
      params.type.forEach(t => searchParams.append('type', t))
    }
    if (params.minBedrooms !== undefined) searchParams.set('minbeds', String(params.minBedrooms))
    if (params.maxBedrooms !== undefined) searchParams.set('maxbeds', String(params.maxBedrooms))
    if (params.minBathrooms !== undefined) searchParams.set('minbaths', String(params.minBathrooms))
    if (params.maxBathrooms !== undefined) searchParams.set('maxbaths', String(params.maxBathrooms))
    if (params.minArea !== undefined) searchParams.set('minarea', String(params.minArea))
    if (params.maxArea !== undefined) searchParams.set('maxarea', String(params.maxArea))
    if (params.status?.length) {
      params.status.forEach(s => searchParams.append('status', s))
    } else {
      searchParams.append('status', 'active')
    }
    if (params.limit !== undefined) searchParams.set('limit', String(params.limit))
    if (params.offset !== undefined) searchParams.set('offset', String(params.offset))
    if (params.lastId) searchParams.set('lastId', params.lastId)
    if (params.sort) searchParams.set('sort', params.sort)

    const url = `${this.baseUrl}/properties?${searchParams.toString()}`
    const response = await this.fetchWithRateLimit(url)
    return response.json()
  }

  /**
   * Get a single listing by MLS ID
   */
  async getListing(mlsId: string): Promise<SimplyRETSProperty> {
    const url = `${this.baseUrl}/properties/${mlsId}`
    const response = await this.fetchWithRateLimit(url)
    return response.json()
  }

  /**
   * Search recently sold properties (for comps)
   */
  async searchSoldProperties(params: {
    cities?: string[]
    postalCodes?: string[]
    minPrice?: number
    maxPrice?: number
    minBedrooms?: number
    maxBedrooms?: number
    minBathrooms?: number
    maxBathrooms?: number
    minArea?: number
    maxArea?: number
    limit?: number
  }): Promise<SimplyRETSProperty[]> {
    return this.searchListings({
      ...params,
      status: ['closed'],
      sort: '-listdate',
      limit: params.limit || 20,
    })
  }

  /**
   * Fetch all active listings for given markets, paginating through results
   */
  async fetchAllListings(params: {
    cities?: string[]
    postalCodes?: string[]
    counties?: string[]
    minPrice?: number
    maxPrice?: number
    propertyTypes?: string[]
    minBedrooms?: number
    maxBedrooms?: number
    minBathrooms?: number
    maxBathrooms?: number
    minSqft?: number
    maxSqft?: number
    maxResults?: number
  }): Promise<SimplyRETSProperty[]> {
    const allListings: SimplyRETSProperty[] = []
    const pageSize = 200
    const maxResults = params.maxResults || 500
    let offset = 0

    while (allListings.length < maxResults) {
      const batch = await this.searchListings({
        cities: params.cities,
        postalCodes: params.postalCodes,
        counties: params.counties,
        minPrice: params.minPrice,
        maxPrice: params.maxPrice,
        type: params.propertyTypes,
        minBedrooms: params.minBedrooms,
        maxBedrooms: params.maxBedrooms,
        minBathrooms: params.minBathrooms,
        maxBathrooms: params.maxBathrooms,
        minArea: params.minSqft,
        maxArea: params.maxSqft,
        limit: pageSize,
        offset,
      })

      if (batch.length === 0) break

      allListings.push(...batch)
      offset += pageSize

      if (batch.length < pageSize) break
    }

    return allListings.slice(0, maxResults)
  }

  /**
   * Convert SimplyRETS property to our normalized MLSListing format
   */
  static toMLSListing(raw: SimplyRETSProperty): Omit<MLSListing, 'id' | 'first_seen_at' | 'last_updated_at' | 'removed_at'> {
    const description = raw.remarks || ''
    const conditionKeywords = extractConditionKeywords(description)
    const sqft = raw.property?.area || 0
    const listPrice = raw.listPrice || 0

    return {
      mls_id: raw.mlsId,
      mls_source: 'simplyrets',

      address: raw.address?.full || '',
      city: raw.address?.city || '',
      state: raw.address?.state || '',
      zip_code: raw.address?.postalCode || '',
      county: raw.address?.county || '',
      latitude: raw.geo?.lat,
      longitude: raw.geo?.lng,

      property_type: normalizePropertyType(raw.property?.type || '', raw.property?.subType || ''),
      bedrooms: raw.property?.bedrooms,
      bathrooms: raw.property?.bathrooms,
      sqft,
      lot_sqft: raw.property?.lotSize,
      year_built: raw.property?.yearBuilt,
      stories: raw.property?.stories,
      garage_spaces: raw.property?.garageSpaces,

      list_price: listPrice,
      original_list_price: raw.originalListPrice,
      price_per_sqft: sqft > 0 ? Math.round(listPrice / sqft) : undefined,
      listing_status: raw.mls?.status || 'active',
      dom: raw.mls?.daysOnMarket || 0,
      listing_date: raw.listDate,
      listing_description: description,
      listing_agent: raw.agent
        ? `${raw.agent.firstName || ''} ${raw.agent.lastName || ''}`.trim()
        : undefined,
      listing_office: raw.agent?.office?.name,

      condition_keywords: conditionKeywords,
      has_photos: (raw.photos?.length || 0) > 0,
      photo_count: raw.photos?.length || 0,
      virtual_tour_url: raw.virtualTourUrl,

      price_history: buildPriceHistory(raw),

      raw_data: raw as unknown as Record<string, unknown>,
    }
  }
}

/**
 * Build price history from listing data
 */
function buildPriceHistory(raw: SimplyRETSProperty): PriceChange[] {
  const history: PriceChange[] = []

  if (raw.originalListPrice && raw.listPrice && raw.originalListPrice !== raw.listPrice) {
    const change = raw.listPrice - raw.originalListPrice
    const changePct = raw.originalListPrice > 0
      ? (change / raw.originalListPrice) * 100
      : 0

    history.push({
      date: raw.listDate || new Date().toISOString().split('T')[0],
      price: raw.originalListPrice,
      change: 0,
      change_pct: 0,
    })

    history.push({
      date: raw.modified || new Date().toISOString().split('T')[0],
      price: raw.listPrice,
      change: Math.round(change),
      change_pct: Math.round(changePct * 100) / 100,
    })
  }

  return history
}

/**
 * Create a configured MLS client instance
 */
export function createMLSClient(): MLSClient {
  if (!MLS_CONFIG.apiKey || !MLS_CONFIG.apiSecret) {
    throw new Error(
      'MLS API credentials not configured. Set SIMPLYRETS_API_KEY and SIMPLYRETS_API_SECRET environment variables.'
    )
  }
  return new MLSClient()
}
