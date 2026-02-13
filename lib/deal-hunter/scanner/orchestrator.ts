// Scanner Orchestrator
// Main engine that coordinates MLS scanning, PropertyRadar enrichment,
// analysis, scoring, and deal creation

import { createClient } from '@supabase/supabase-js'
import { createMLSClient, MLSClient } from '../mls/client'
import { createPropertyRadarClient, PropertyRadarClient } from '../property-radar/client'
import { filterListings, collectDistressSignals, applyPropertyRadarFilters } from '../analysis/filtering-engine'
import { calculateARV } from '../analysis/arv-calculator'
import { estimateRepairs } from '../analysis/repair-estimator'
import { scoreDeal, calculate70PercentRule } from '../analysis/deal-scorer'
import { SCANNER_CONFIG } from '../config'
import type {
  ScannerSettings,
  MLSListing,
  Deal,
  ScanHistory,
  ScanType,
  ScanError,
} from '@/types/deal-hunter'

interface ScanResult {
  scanId: string
  listingsScanned: number
  newListingsFound: number
  dealsCreated: number
  dealsUpdated: number
  highScoreDeals: number
  errors: ScanError[]
  duration: number
}

/**
 * Run a complete scan for a user
 */
export async function runScan(params: {
  userId: string
  scanType: ScanType
  settings: ScannerSettings
}): Promise<ScanResult> {
  const startTime = Date.now()
  const errors: ScanError[] = []
  let listingsScanned = 0
  let newListingsFound = 0
  let dealsCreated = 0
  let dealsUpdated = 0
  let highScoreDeals = 0

  // Create Supabase service client for DB operations
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // Create scan history record
  const { data: scanRecord } = await supabase
    .from('scan_history')
    .insert({
      user_id: params.userId,
      scan_type: params.scanType,
      status: 'running',
    })
    .select()
    .single()

  const scanId = scanRecord?.id || ''

  try {
    // Step 1: Fetch MLS listings
    let mlsClient: MLSClient
    try {
      mlsClient = createMLSClient()
    } catch (error) {
      errors.push({
        source: 'mls_init',
        message: error instanceof Error ? error.message : 'Failed to initialize MLS client',
        timestamp: new Date().toISOString(),
      })
      await finalizeScan(supabase, scanId, 'failed', {
        listingsScanned, newListingsFound, dealsCreated, dealsUpdated, highScoreDeals, errors,
      })
      return { scanId, listingsScanned, newListingsFound, dealsCreated, dealsUpdated, highScoreDeals, errors, duration: Date.now() - startTime }
    }

    console.log(`[Scanner] Fetching MLS listings for user ${params.userId}...`)

    const rawListings = await mlsClient.fetchAllListings({
      cities: params.settings.target_markets.length > 0 ? params.settings.target_markets : undefined,
      postalCodes: params.settings.target_zip_codes.length > 0 ? params.settings.target_zip_codes : undefined,
      counties: params.settings.target_counties.length > 0 ? params.settings.target_counties : undefined,
      minPrice: params.settings.min_price || undefined,
      maxPrice: params.settings.max_price || undefined,
      propertyTypes: params.settings.property_types,
      minBedrooms: params.settings.min_bedrooms || undefined,
      maxBedrooms: params.settings.max_bedrooms || undefined,
      minBathrooms: params.settings.min_bathrooms || undefined,
      maxBathrooms: params.settings.max_bathrooms || undefined,
      minSqft: params.settings.min_sqft || undefined,
      maxSqft: params.settings.max_sqft || undefined,
      maxResults: SCANNER_CONFIG.maxListingsPerScan,
    })

    console.log(`[Scanner] Found ${rawListings.length} MLS listings`)

    // Step 2: Normalize and upsert MLS listings into database
    const normalizedListings: MLSListing[] = []
    for (const raw of rawListings) {
      try {
        const normalized = MLSClient.toMLSListing(raw)

        // Upsert into mls_listings table
        const { data: dbListing, error: upsertError } = await supabase
          .from('mls_listings')
          .upsert(
            {
              ...normalized,
              last_updated_at: new Date().toISOString(),
            },
            { onConflict: 'mls_id' }
          )
          .select()
          .single()

        if (upsertError) {
          errors.push({
            source: 'mls_upsert',
            message: upsertError.message,
            timestamp: new Date().toISOString(),
            details: { mls_id: raw.mlsId },
          })
          continue
        }

        if (dbListing) {
          normalizedListings.push(dbListing as MLSListing)
          listingsScanned++
        }
      } catch (error) {
        errors.push({
          source: 'mls_normalize',
          message: error instanceof Error ? error.message : 'Failed to normalize listing',
          timestamp: new Date().toISOString(),
          details: { mls_id: raw.mlsId },
        })
      }
    }

    // Step 3: Apply filtering engine
    const filterResults = filterListings(normalizedListings, params.settings)
    const passedListings = filterResults.filter(r => r.passed)

    console.log(`[Scanner] ${passedListings.length} listings passed filters`)

    // Step 4: Enrich with PropertyRadar data
    let prClient: PropertyRadarClient | null = null
    try {
      prClient = createPropertyRadarClient()
    } catch (error) {
      console.log('[Scanner] PropertyRadar not configured, skipping enrichment')
    }

    // Step 5: Analyze each passing listing
    for (const filterResult of passedListings) {
      try {
        const listing = filterResult.listing

        // Check if deal already exists for this user + listing
        const { data: existingDeal } = await supabase
          .from('deals')
          .select('id, deal_score')
          .eq('user_id', params.userId)
          .eq('mls_listing_id', listing.id)
          .single()

        // Get PropertyRadar data
        let prData = null
        if (prClient) {
          try {
            const prResult = await prClient.lookupByAddress({
              address: listing.address,
              city: listing.city,
              state: listing.state,
              zipCode: listing.zip_code,
            })

            if (prResult) {
              const normalized = PropertyRadarClient.toPropertyRadarData(prResult, listing.id)
              const { data: dbPrData } = await supabase
                .from('property_radar_data')
                .upsert(
                  {
                    ...normalized,
                    updated_at: new Date().toISOString(),
                  },
                  { onConflict: 'property_radar_id' }
                )
                .select()
                .single()
              prData = dbPrData
            }
          } catch (error) {
            errors.push({
              source: 'property_radar',
              message: error instanceof Error ? error.message : 'PropertyRadar lookup failed',
              timestamp: new Date().toISOString(),
              details: { address: listing.address },
            })
          }
        }

        // Apply PropertyRadar filters if applicable
        if (prData && prClient) {
          const prFilter = applyPropertyRadarFilters(listing, prData, params.settings)
          if (!prFilter.passed) {
            continue // Skip if PropertyRadar filters reject
          }
        }

        // Calculate ARV
        let arvResult = null
        try {
          arvResult = await calculateARV(listing, mlsClient)
        } catch (error) {
          errors.push({
            source: 'arv_calc',
            message: error instanceof Error ? error.message : 'ARV calculation failed',
            timestamp: new Date().toISOString(),
            details: { address: listing.address },
          })
        }

        // Estimate repairs
        const repairEstimate = estimateRepairs(listing, listing.year_built)

        // Score the deal
        const scoreBreakdown = scoreDeal({
          listing,
          arvResult: arvResult || undefined,
          repairEstimate,
          propertyRadar: prData || undefined,
          settings: params.settings,
        })

        // Skip if below minimum score threshold
        if (scoreBreakdown.total < params.settings.min_deal_score) {
          continue
        }

        // Calculate 70% rule
        const rule70 = arvResult
          ? calculate70PercentRule({
              arv: arvResult.arv,
              repairEstimate: repairEstimate.mid,
              arvPercentage: params.settings.max_arv_percentage,
            })
          : null

        // Collect distress signals
        const distressSignals = collectDistressSignals(listing, prData || undefined)

        // Build deal record
        const dealData = {
          user_id: params.userId,
          mls_listing_id: listing.id,
          property_radar_id: prData?.id || null,

          address: listing.address,
          city: listing.city,
          state: listing.state,
          zip_code: listing.zip_code,
          property_type: listing.property_type,
          bedrooms: listing.bedrooms,
          bathrooms: listing.bathrooms,
          sqft: listing.sqft,

          list_price: listing.list_price,
          original_list_price: listing.original_list_price,
          price_per_sqft: listing.price_per_sqft,

          arv: arvResult?.arv || null,
          arv_confidence: arvResult?.confidence || null,
          comp_count: arvResult?.comp_count || 0,
          comps: arvResult?.comps || [],

          repair_estimate_low: repairEstimate.low,
          repair_estimate_high: repairEstimate.high,
          repair_estimate_mid: repairEstimate.mid,
          repair_breakdown: repairEstimate.breakdown,

          max_offer_70_rule: rule70?.maxOffer || null,
          potential_profit: rule70?.potentialProfit || null,
          wholesale_fee_estimate: rule70?.wholesaleFee || SCANNER_CONFIG.defaultWholesaleFee,

          estimated_equity: prData?.estimated_equity || null,
          equity_percentage: prData?.equity_percentage || null,
          owner_type: prData?.owner_type || null,
          owner_occupied: prData?.owner_occupied || null,
          distress_signals: distressSignals,

          deal_score: scoreBreakdown.total,
          score_breakdown: scoreBreakdown,

          last_analyzed_at: new Date().toISOString(),
        }

        if (existingDeal) {
          // Update existing deal
          await supabase
            .from('deals')
            .update(dealData)
            .eq('id', existingDeal.id)

          dealsUpdated++
        } else {
          // Create new deal
          await supabase
            .from('deals')
            .insert({
              ...dealData,
              deal_status: 'new',
              first_seen_at: new Date().toISOString(),
            })

          dealsCreated++
          newListingsFound++
        }

        if (scoreBreakdown.total >= (params.settings.high_score_threshold || 80)) {
          highScoreDeals++
        }
      } catch (error) {
        errors.push({
          source: 'deal_analysis',
          message: error instanceof Error ? error.message : 'Deal analysis failed',
          timestamp: new Date().toISOString(),
        })
      }
    }

    // Step 6: Update scan history
    await finalizeScan(supabase, scanId, 'completed', {
      listingsScanned, newListingsFound, dealsCreated, dealsUpdated, highScoreDeals, errors,
    })

    // Step 7: Update scanner settings last_scan_at
    await supabase
      .from('scanner_settings')
      .update({ last_scan_at: new Date().toISOString() })
      .eq('user_id', params.userId)

    console.log(`[Scanner] Scan complete. Created: ${dealsCreated}, Updated: ${dealsUpdated}, High score: ${highScoreDeals}`)

  } catch (error) {
    errors.push({
      source: 'scan_orchestrator',
      message: error instanceof Error ? error.message : 'Scan failed',
      timestamp: new Date().toISOString(),
    })

    await finalizeScan(supabase, scanId, 'failed', {
      listingsScanned, newListingsFound, dealsCreated, dealsUpdated, highScoreDeals, errors,
    })
  }

  return {
    scanId,
    listingsScanned,
    newListingsFound,
    dealsCreated,
    dealsUpdated,
    highScoreDeals,
    errors,
    duration: Date.now() - startTime,
  }
}

/**
 * Finalize a scan record in the database
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function finalizeScan(
  supabase: any,
  scanId: string,
  status: 'completed' | 'failed',
  results: {
    listingsScanned: number
    newListingsFound: number
    dealsCreated: number
    dealsUpdated: number
    highScoreDeals: number
    errors: ScanError[]
  }
) {
  if (!scanId) return

  await supabase
    .from('scan_history')
    .update({
      status,
      completed_at: new Date().toISOString(),
      listings_scanned: results.listingsScanned,
      new_listings_found: results.newListingsFound,
      deals_created: results.dealsCreated,
      deals_updated: results.dealsUpdated,
      high_score_deals: results.highScoreDeals,
      errors: results.errors,
    })
    .eq('id', scanId)
}

/**
 * Check if a scan should run based on interval
 */
export function shouldRunScan(settings: ScannerSettings): boolean {
  if (!settings.scan_enabled) return false
  if (!settings.last_scan_at) return true

  const lastScan = new Date(settings.last_scan_at).getTime()
  const now = Date.now()
  const intervalMs = settings.scan_interval_hours * 60 * 60 * 1000

  return now - lastScan >= intervalMs
}

/**
 * Get all users who need a scan
 */
export async function getUsersNeedingScan(): Promise<Array<{ user_id: string; settings: ScannerSettings }>> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data: allSettings } = await supabase
    .from('scanner_settings')
    .select('*')
    .eq('scan_enabled', true)

  if (!allSettings) return []

  return allSettings
    .filter(s => shouldRunScan(s as ScannerSettings))
    .map(s => ({
      user_id: s.user_id,
      settings: s as ScannerSettings,
    }))
}
