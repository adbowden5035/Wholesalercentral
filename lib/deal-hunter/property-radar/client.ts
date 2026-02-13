// PropertyRadar API Client

import { PROPERTY_RADAR_CONFIG } from '../config'
import type {
  PropertyRadarSearchParams,
  PropertyRadarCriteria,
  PropertyRadarPropertyResult,
  PropertyRadarData,
} from '@/types/deal-hunter'

export class PropertyRadarClient {
  private baseUrl: string
  private apiToken: string
  private lastRequestTime = 0

  constructor() {
    this.baseUrl = PROPERTY_RADAR_CONFIG.baseUrl
    this.apiToken = PROPERTY_RADAR_CONFIG.apiToken
  }

  /**
   * Rate-limited fetch wrapper
   */
  private async fetchWithRateLimit(
    url: string,
    options: RequestInit = {}
  ): Promise<Response> {
    const now = Date.now()
    const timeSinceLastRequest = now - this.lastRequestTime

    if (timeSinceLastRequest < PROPERTY_RADAR_CONFIG.requestDelayMs) {
      await new Promise(resolve =>
        setTimeout(resolve, PROPERTY_RADAR_CONFIG.requestDelayMs - timeSinceLastRequest)
      )
    }

    this.lastRequestTime = Date.now()

    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(
        `PropertyRadar API error ${response.status}: ${errorText}`
      )
    }

    return response
  }

  /**
   * Search properties using PropertyRadar's criteria system
   */
  async searchProperties(params: {
    zipCodes?: string[]
    cities?: string[]
    counties?: string[]
    absenteeOwner?: boolean
    outOfStateOwner?: boolean
    corporateOwned?: boolean
    taxDelinquent?: boolean
    foreclosureStatus?: string[]
    minEquityPercent?: number
    minYearsOwned?: number
    propertyTypes?: string[]
    limit?: number
    start?: number
  }): Promise<PropertyRadarPropertyResult[]> {
    const criteria: PropertyRadarCriteria[] = []

    if (params.zipCodes?.length) {
      criteria.push({ name: 'ZipCode', value: params.zipCodes })
    }
    if (params.cities?.length) {
      criteria.push({ name: 'City', value: params.cities })
    }
    if (params.counties?.length) {
      criteria.push({ name: 'County', value: params.counties })
    }
    if (params.absenteeOwner !== undefined) {
      criteria.push({ name: 'AbsenteeOwner', value: params.absenteeOwner })
    }
    if (params.outOfStateOwner !== undefined) {
      criteria.push({ name: 'OutOfStateOwner', value: params.outOfStateOwner })
    }
    if (params.corporateOwned !== undefined) {
      criteria.push({ name: 'CorporateOwned', value: params.corporateOwned })
    }
    if (params.taxDelinquent !== undefined) {
      criteria.push({ name: 'TaxDelinquent', value: params.taxDelinquent })
    }
    if (params.foreclosureStatus?.length) {
      criteria.push({ name: 'ForeclosureStatus', value: params.foreclosureStatus })
    }
    if (params.minEquityPercent !== undefined) {
      criteria.push({ name: 'EquityPercentMin', value: params.minEquityPercent })
    }
    if (params.minYearsOwned !== undefined) {
      criteria.push({ name: 'YearsOwnedMin', value: params.minYearsOwned })
    }
    if (params.propertyTypes?.length) {
      criteria.push({ name: 'PropertyType', value: params.propertyTypes })
    }

    const searchParams: PropertyRadarSearchParams = {
      Criteria: criteria,
      Fields: [...PROPERTY_RADAR_CONFIG.defaultFields],
      Limit: params.limit || 100,
      Start: params.start || 0,
    }

    const url = `${this.baseUrl}/properties`
    const response = await this.fetchWithRateLimit(url, {
      method: 'POST',
      body: JSON.stringify(searchParams),
    })

    const data = await response.json()
    return data.results || data || []
  }

  /**
   * Look up a specific property by address
   */
  async lookupByAddress(params: {
    address: string
    city: string
    state: string
    zipCode: string
  }): Promise<PropertyRadarPropertyResult | null> {
    const criteria: PropertyRadarCriteria[] = [
      { name: 'Address', value: params.address },
      { name: 'City', value: [params.city] },
      { name: 'State', value: [params.state] },
      { name: 'ZipCode', value: [params.zipCode] },
    ]

    const searchParams: PropertyRadarSearchParams = {
      Criteria: criteria,
      Fields: [...PROPERTY_RADAR_CONFIG.defaultFields],
      Limit: 1,
    }

    const url = `${this.baseUrl}/properties`
    const response = await this.fetchWithRateLimit(url, {
      method: 'POST',
      body: JSON.stringify(searchParams),
    })

    const data = await response.json()
    const results = data.results || data || []
    return results.length > 0 ? results[0] : null
  }

  /**
   * Batch lookup multiple properties by address
   */
  async batchLookup(
    properties: Array<{
      address: string
      city: string
      state: string
      zipCode: string
    }>
  ): Promise<Map<string, PropertyRadarPropertyResult>> {
    const results = new Map<string, PropertyRadarPropertyResult>()

    for (const prop of properties) {
      try {
        const result = await this.lookupByAddress(prop)
        if (result) {
          const key = `${prop.address}|${prop.city}|${prop.state}`.toLowerCase()
          results.set(key, result)
        }
      } catch (error) {
        console.error(`PropertyRadar lookup failed for ${prop.address}:`, error)
      }
    }

    return results
  }

  /**
   * Convert PropertyRadar result to our normalized format
   */
  static toPropertyRadarData(
    raw: PropertyRadarPropertyResult,
    mlsListingId?: string
  ): Omit<PropertyRadarData, 'id' | 'fetched_at' | 'updated_at'> {
    return {
      property_radar_id: raw.RadarID,
      mls_listing_id: mlsListingId,

      address: raw.Address || '',
      city: raw.City || '',
      state: raw.State || '',
      zip_code: raw.ZipCode || '',

      owner_name: raw.OwnerName,
      owner_type: raw.OwnerType,
      owner_occupied: raw.OwnerOccupied,
      absentee_owner: raw.AbsenteeOwner,
      out_of_state_owner: raw.OutOfStateOwner,
      corporate_owned: raw.CorporateOwned,
      owner_mailing_address: raw.OwnerMailingAddress,
      owner_mailing_city: raw.OwnerMailingCity,
      owner_mailing_state: raw.OwnerMailingState,
      owner_mailing_zip: raw.OwnerMailingZip,
      years_owned: raw.YearsOwned,

      estimated_value: raw.EstimatedValue,
      assessed_value: raw.AssessedValue,
      tax_amount: raw.TaxAmount,
      tax_delinquent: raw.TaxDelinquent || false,
      tax_delinquent_amount: raw.TaxDelinquentAmount,

      mortgage_balance: raw.MortgageBalance,
      mortgage_date: raw.MortgageDate,
      mortgage_rate: raw.MortgageRate,
      mortgage_type: raw.MortgageType,
      second_mortgage_balance: raw.SecondMortgageBalance,
      estimated_equity: raw.EstimatedEquity,
      equity_percentage: raw.EquityPercent,
      loan_to_value: raw.LTV,

      foreclosure_status: raw.ForeclosureStatus,
      foreclosure_date: raw.ForeclosureDate,
      lis_pendens: raw.LisPendens || false,
      bankruptcy: raw.Bankruptcy || false,
      probate: raw.Probate || false,
      divorce: raw.Divorce || false,

      last_sale_date: raw.LastSaleDate,
      last_sale_price: raw.LastSalePrice,

      raw_data: raw as unknown as Record<string, unknown>,
    }
  }
}

/**
 * Create a configured PropertyRadar client instance
 */
export function createPropertyRadarClient(): PropertyRadarClient {
  if (!PROPERTY_RADAR_CONFIG.apiToken) {
    throw new Error(
      'PropertyRadar API token not configured. Set PROPERTY_RADAR_API_TOKEN environment variable.'
    )
  }
  return new PropertyRadarClient()
}
