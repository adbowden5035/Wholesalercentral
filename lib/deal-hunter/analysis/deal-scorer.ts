// Deal Scoring Algorithm
// Weighted scoring model that rates deals 1-100

import { DEFAULT_SCORING_WEIGHTS, SCANNER_CONFIG } from '../config'
import type {
  MLSListing,
  PropertyRadarData,
  ARVResult,
  RepairEstimate,
  ScoreBreakdown,
  ScoringWeights,
  ScannerSettings,
} from '@/types/deal-hunter'
import { calculatePriceDrop } from '../mls/normalize'

/**
 * Score a deal on a 1-100 scale based on multiple weighted factors
 */
export function scoreDeal(params: {
  listing: MLSListing
  arvResult?: ARVResult
  repairEstimate?: RepairEstimate
  propertyRadar?: PropertyRadarData
  settings?: ScannerSettings
  weights?: ScoringWeights
}): ScoreBreakdown {
  const {
    listing,
    arvResult,
    repairEstimate,
    propertyRadar,
    settings,
  } = params
  const weights = params.weights || DEFAULT_SCORING_WEIGHTS

  const breakdown: ScoreBreakdown = {
    price_to_arv: 0,
    equity: 0,
    motivation_signals: 0,
    market_conditions: 0,
    property_condition: 0,
    location: 0,
    days_on_market: 0,
    price_drops: 0,
    owner_situation: 0,
    total: 0,
    weights,
  }

  // ============================================================
  // 1. Price to ARV (25 points max)
  // How far below ARV the property is listed
  // ============================================================
  if (arvResult && arvResult.arv > 0) {
    const maxArvPct = settings?.max_arv_percentage || SCANNER_CONFIG.defaultMaxArvPercentage
    const repairCost = repairEstimate?.mid || 0
    const totalInvestment = listing.list_price + repairCost
    const arvRatio = (totalInvestment / arvResult.arv) * 100

    // Perfect score at 60% of ARV, zero at 90%+
    if (arvRatio <= 60) {
      breakdown.price_to_arv = weights.price_to_arv
    } else if (arvRatio <= maxArvPct) {
      // Linear scale from maxArvPct (0 points) to 60% (full points)
      const range = maxArvPct - 60
      const position = maxArvPct - arvRatio
      breakdown.price_to_arv = Math.round((position / range) * weights.price_to_arv)
    } else if (arvRatio <= 85) {
      // Small partial credit for slightly over threshold
      breakdown.price_to_arv = Math.round(weights.price_to_arv * 0.2)
    }
    // else: 0 points (over 85% of ARV)
  }

  // ============================================================
  // 2. Equity Score (15 points max)
  // More equity = more motivated seller, more room for deals
  // ============================================================
  if (propertyRadar?.equity_percentage !== undefined) {
    const equityPct = propertyRadar.equity_percentage
    if (equityPct >= 80) breakdown.equity = weights.equity
    else if (equityPct >= 60) breakdown.equity = Math.round(weights.equity * 0.8)
    else if (equityPct >= 40) breakdown.equity = Math.round(weights.equity * 0.6)
    else if (equityPct >= 20) breakdown.equity = Math.round(weights.equity * 0.3)
    // else: 0 points (low equity)
  }

  // ============================================================
  // 3. Motivation Signals (15 points max)
  // Keywords and signals indicating motivated seller
  // ============================================================
  {
    const motivationKeywords = listing.condition_keywords?.length || 0
    let motivationScore = 0

    // Keyword density
    if (motivationKeywords >= 4) motivationScore += 60
    else if (motivationKeywords >= 3) motivationScore += 45
    else if (motivationKeywords >= 2) motivationScore += 30
    else if (motivationKeywords >= 1) motivationScore += 15

    // PropertyRadar distress signals
    if (propertyRadar) {
      if (propertyRadar.foreclosure_status && propertyRadar.foreclosure_status !== 'none') motivationScore += 15
      if (propertyRadar.tax_delinquent) motivationScore += 10
      if (propertyRadar.lis_pendens) motivationScore += 10
      if (propertyRadar.bankruptcy) motivationScore += 10
      if (propertyRadar.probate) motivationScore += 10
      if (propertyRadar.divorce) motivationScore += 5
    }

    breakdown.motivation_signals = Math.round(
      Math.min(motivationScore / 100, 1) * weights.motivation_signals
    )
  }

  // ============================================================
  // 4. Market Conditions (10 points max)
  // DOM relative to market average, absorption rate
  // ============================================================
  {
    let marketScore = 50 // Neutral starting point

    // Listings with high DOM relative to area suggest buyer's market / motivated seller
    if (listing.dom >= 120) marketScore += 30
    else if (listing.dom >= 90) marketScore += 20
    else if (listing.dom >= 60) marketScore += 10

    // Low price per sqft relative to area
    if (listing.price_per_sqft && arvResult?.median_price_per_sqft) {
      const pricePctOfMedian = (listing.price_per_sqft / arvResult.median_price_per_sqft) * 100
      if (pricePctOfMedian <= 60) marketScore += 20
      else if (pricePctOfMedian <= 70) marketScore += 15
      else if (pricePctOfMedian <= 80) marketScore += 10
    }

    breakdown.market_conditions = Math.round(
      Math.min(marketScore / 100, 1) * weights.market_conditions
    )
  }

  // ============================================================
  // 5. Property Condition (10 points max)
  // Properties needing work = better wholesale opportunity
  // ============================================================
  if (repairEstimate) {
    // For wholesaling, worse condition = better (more room for investor margin)
    switch (repairEstimate.condition) {
      case 'distressed':
        breakdown.property_condition = weights.property_condition
        break
      case 'poor':
        breakdown.property_condition = Math.round(weights.property_condition * 0.8)
        break
      case 'fair':
        breakdown.property_condition = Math.round(weights.property_condition * 0.5)
        break
      case 'good':
        breakdown.property_condition = Math.round(weights.property_condition * 0.2)
        break
      case 'excellent':
        breakdown.property_condition = 0
        break
    }
  }

  // ============================================================
  // 6. Location Score (5 points max)
  // Based on market desirability and demand
  // ============================================================
  {
    // Give baseline points — location scoring requires market data
    // that would come from the ARV confidence
    if (arvResult) {
      if (arvResult.confidence >= 70) breakdown.location = weights.location
      else if (arvResult.confidence >= 50) breakdown.location = Math.round(weights.location * 0.7)
      else breakdown.location = Math.round(weights.location * 0.4)
    } else {
      breakdown.location = Math.round(weights.location * 0.5)
    }
  }

  // ============================================================
  // 7. Days on Market (8 points max)
  // Higher DOM = more motivated seller
  // ============================================================
  {
    const dom = listing.dom || 0
    if (dom >= 180) breakdown.days_on_market = weights.days_on_market
    else if (dom >= 120) breakdown.days_on_market = Math.round(weights.days_on_market * 0.8)
    else if (dom >= 90) breakdown.days_on_market = Math.round(weights.days_on_market * 0.6)
    else if (dom >= 60) breakdown.days_on_market = Math.round(weights.days_on_market * 0.4)
    else if (dom >= 30) breakdown.days_on_market = Math.round(weights.days_on_market * 0.2)
    // else: 0 (fresh listing, seller not yet motivated by time)
  }

  // ============================================================
  // 8. Price Drops (7 points max)
  // More/bigger price drops = more motivated
  // ============================================================
  {
    if (listing.original_list_price && listing.list_price < listing.original_list_price) {
      const dropPct = calculatePriceDrop(listing.original_list_price, listing.list_price)
      const priceChanges = listing.price_history?.length || 0

      let dropScore = 0

      // Size of drop
      if (dropPct >= 20) dropScore += 50
      else if (dropPct >= 15) dropScore += 40
      else if (dropPct >= 10) dropScore += 30
      else if (dropPct >= 5) dropScore += 20
      else dropScore += 10

      // Number of price changes
      if (priceChanges >= 4) dropScore += 30
      else if (priceChanges >= 3) dropScore += 20
      else if (priceChanges >= 2) dropScore += 10

      breakdown.price_drops = Math.round(
        Math.min(dropScore / 80, 1) * weights.price_drops
      )
    }
  }

  // ============================================================
  // 9. Owner Situation (5 points max)
  // Absentee, out-of-state, corporate, long ownership
  // ============================================================
  if (propertyRadar) {
    let ownerScore = 0

    if (propertyRadar.absentee_owner) ownerScore += 25
    if (propertyRadar.out_of_state_owner) ownerScore += 25
    if (propertyRadar.corporate_owned) ownerScore += 15
    if (propertyRadar.years_owned && propertyRadar.years_owned >= 15) ownerScore += 20
    if (propertyRadar.years_owned && propertyRadar.years_owned >= 25) ownerScore += 15

    breakdown.owner_situation = Math.round(
      Math.min(ownerScore / 100, 1) * weights.owner_situation
    )
  }

  // ============================================================
  // Calculate Total Score
  // ============================================================
  breakdown.total = Math.min(
    breakdown.price_to_arv +
    breakdown.equity +
    breakdown.motivation_signals +
    breakdown.market_conditions +
    breakdown.property_condition +
    breakdown.location +
    breakdown.days_on_market +
    breakdown.price_drops +
    breakdown.owner_situation,
    100
  )

  return breakdown
}

/**
 * Classify deal score into categories
 */
export function classifyDealScore(score: number): {
  label: string
  color: string
  emoji: string
} {
  if (score >= 80) return { label: 'Hot Deal', color: '#ef4444', emoji: '🔥' }
  if (score >= 65) return { label: 'Strong Lead', color: '#f97316', emoji: '⭐' }
  if (score >= 50) return { label: 'Worth Reviewing', color: '#eab308', emoji: '👀' }
  if (score >= 35) return { label: 'Marginal', color: '#6b7280', emoji: '📋' }
  return { label: 'Low Priority', color: '#9ca3af', emoji: '📄' }
}

/**
 * Calculate the 70% rule max offer
 * MAO = ARV × 70% - Repair Costs - Wholesale Fee
 */
export function calculate70PercentRule(params: {
  arv: number
  repairEstimate: number
  wholesaleFee?: number
  arvPercentage?: number
}): {
  maxOffer: number
  potentialProfit: number
  wholesaleFee: number
} {
  const arvPercentage = (params.arvPercentage || SCANNER_CONFIG.defaultMaxArvPercentage) / 100
  const wholesaleFee = params.wholesaleFee || SCANNER_CONFIG.defaultWholesaleFee

  const maxOffer = Math.round(
    params.arv * arvPercentage - params.repairEstimate - wholesaleFee
  )

  const potentialProfit = Math.round(
    params.arv - params.repairEstimate - maxOffer
  )

  return {
    maxOffer: Math.max(maxOffer, 0),
    potentialProfit: Math.max(potentialProfit, 0),
    wholesaleFee,
  }
}
