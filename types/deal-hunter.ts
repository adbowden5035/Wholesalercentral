// Deal Hunter Bot - Type Definitions

// ============================================================
// Scanner Settings
// ============================================================

export interface ScannerSettings {
  id: string
  user_id: string

  // Target Markets
  target_markets: string[]
  target_zip_codes: string[]
  target_counties: string[]

  // Property Criteria
  property_types: string[]
  min_bedrooms: number
  max_bedrooms?: number
  min_bathrooms: number
  max_bathrooms?: number
  min_sqft: number
  max_sqft?: number
  min_lot_sqft?: number
  max_lot_sqft?: number
  min_year_built?: number
  max_year_built?: number

  // Price Criteria
  min_price?: number
  max_price: number
  max_price_per_sqft?: number

  // Wholesale Criteria
  max_arv_percentage: number
  min_equity_percentage: number
  min_deal_score: number
  max_repair_estimate?: number

  // MLS Filters
  min_dom?: number
  max_dom?: number
  price_drop_percentage?: number
  keywords: string[]

  // PropertyRadar Filters
  owner_occupied_only: boolean
  absentee_owner_only: boolean
  out_of_state_owner: boolean
  corporate_owned: boolean
  min_mortgage_age_years?: number
  tax_delinquent: boolean
  pre_foreclosure: boolean
  high_equity: boolean

  // Notification Preferences
  notification_email?: string
  notification_telegram_chat_id?: string
  notification_sms_phone?: string
  daily_briefing_time: string
  alert_on_high_score: boolean
  high_score_threshold: number

  // Scan Schedule
  scan_interval_hours: number
  scan_enabled: boolean
  last_scan_at?: string

  created_at: string
  updated_at: string
}

// ============================================================
// MLS Listing
// ============================================================

export interface MLSListing {
  id: string
  mls_id: string
  mls_source: string

  // Property Details
  address: string
  city: string
  state: string
  zip_code: string
  county?: string
  latitude?: number
  longitude?: number

  // Property Characteristics
  property_type: string
  bedrooms?: number
  bathrooms?: number
  sqft?: number
  lot_sqft?: number
  year_built?: number
  stories?: number
  garage_spaces?: number

  // Listing Info
  list_price: number
  original_list_price?: number
  price_per_sqft?: number
  listing_status: string
  dom: number
  listing_date?: string
  listing_description?: string
  listing_agent?: string
  listing_office?: string

  // Condition Signals
  condition_keywords: string[]
  has_photos: boolean
  photo_count: number
  virtual_tour_url?: string

  // Price History
  price_history: PriceChange[]

  raw_data: Record<string, unknown>
  first_seen_at: string
  last_updated_at: string
  removed_at?: string
}

export interface PriceChange {
  date: string
  price: number
  change: number
  change_pct: number
}

// ============================================================
// PropertyRadar Data
// ============================================================

export interface PropertyRadarData {
  id: string
  property_radar_id?: string
  mls_listing_id?: string

  address: string
  city: string
  state: string
  zip_code: string

  // Owner Information
  owner_name?: string
  owner_type?: string
  owner_occupied?: boolean
  absentee_owner?: boolean
  out_of_state_owner?: boolean
  corporate_owned?: boolean
  owner_mailing_address?: string
  owner_mailing_city?: string
  owner_mailing_state?: string
  owner_mailing_zip?: string
  years_owned?: number

  // Financial Data
  estimated_value?: number
  assessed_value?: number
  tax_amount?: number
  tax_delinquent: boolean
  tax_delinquent_amount?: number

  // Mortgage Data
  mortgage_balance?: number
  mortgage_date?: string
  mortgage_rate?: number
  mortgage_type?: string
  second_mortgage_balance?: number
  estimated_equity?: number
  equity_percentage?: number
  loan_to_value?: number

  // Distress Indicators
  foreclosure_status?: string
  foreclosure_date?: string
  lis_pendens: boolean
  bankruptcy: boolean
  probate: boolean
  divorce: boolean

  last_sale_date?: string
  last_sale_price?: number

  raw_data: Record<string, unknown>
  fetched_at: string
  updated_at: string
}

// ============================================================
// Deal (Analyzed Property)
// ============================================================

export type DealStatus =
  | 'new'
  | 'reviewing'
  | 'contacted'
  | 'offer_made'
  | 'under_contract'
  | 'passed'
  | 'closed'
  | 'dead'

export interface Deal {
  id: string
  user_id: string
  mls_listing_id?: string
  property_radar_id?: string

  // Property Summary
  address: string
  city: string
  state: string
  zip_code: string
  property_type: string
  bedrooms?: number
  bathrooms?: number
  sqft?: number

  // Pricing
  list_price: number
  original_list_price?: number
  price_per_sqft?: number

  // Analysis
  arv?: number
  arv_confidence?: number
  comp_count: number
  comps: CompProperty[]

  repair_estimate_low?: number
  repair_estimate_high?: number
  repair_estimate_mid?: number
  repair_breakdown: RepairBreakdown

  // 70% Rule
  max_offer_70_rule?: number
  potential_profit?: number
  wholesale_fee_estimate: number

  // Equity & Owner
  estimated_equity?: number
  equity_percentage?: number
  owner_type?: string
  owner_occupied?: boolean
  distress_signals: string[]

  // Score
  deal_score: number
  score_breakdown: ScoreBreakdown

  // Status
  deal_status: DealStatus
  notes?: string
  user_tags: string[]

  // Tracking
  first_seen_at: string
  last_analyzed_at: string
  status_changed_at: string
  created_at: string
  updated_at: string
}

// ============================================================
// Comp / ARV Types
// ============================================================

export interface CompProperty {
  mls_id: string
  address: string
  city: string
  state: string
  zip_code: string
  sale_price: number
  sale_date: string
  bedrooms: number
  bathrooms: number
  sqft: number
  year_built?: number
  distance_miles: number
  price_per_sqft: number
  similarity_score: number
  adjustments: CompAdjustment[]
  adjusted_price: number
}

export interface CompAdjustment {
  factor: string
  description: string
  amount: number
}

export interface ARVResult {
  arv: number
  arv_low: number
  arv_high: number
  confidence: number
  comp_count: number
  comps: CompProperty[]
  method: 'comp_analysis' | 'price_per_sqft' | 'hybrid'
  median_price_per_sqft: number
}

// ============================================================
// Repair Estimation
// ============================================================

export interface RepairBreakdown {
  roof?: number
  hvac?: number
  plumbing?: number
  electrical?: number
  foundation?: number
  exterior?: number
  interior_paint?: number
  flooring?: number
  kitchen?: number
  bathrooms?: number
  windows?: number
  landscaping?: number
  general?: number
  contingency?: number
}

export type PropertyCondition = 'excellent' | 'good' | 'fair' | 'poor' | 'distressed'

export interface RepairEstimate {
  low: number
  mid: number
  high: number
  condition: PropertyCondition
  breakdown: RepairBreakdown
  per_sqft: number
}

// ============================================================
// Deal Scoring
// ============================================================

export interface ScoreBreakdown {
  price_to_arv: number
  equity: number
  motivation_signals: number
  market_conditions: number
  property_condition: number
  location: number
  days_on_market: number
  price_drops: number
  owner_situation: number
  total: number
  weights: ScoringWeights
}

export interface ScoringWeights {
  price_to_arv: number
  equity: number
  motivation_signals: number
  market_conditions: number
  property_condition: number
  location: number
  days_on_market: number
  price_drops: number
  owner_situation: number
}

// ============================================================
// Watch List
// ============================================================

export interface WatchlistItem {
  id: string
  user_id: string
  deal_id: string
  mls_listing_id?: string

  watch_reason: string
  target_price?: number

  price_at_watch: number
  current_price: number
  price_changes: PriceChange[]
  total_price_drop: number
  total_price_drop_pct: number

  is_active: boolean
  alert_sent: boolean
  last_checked_at: string

  created_at: string
  updated_at: string

  // Joined data
  deal?: Deal
}

// ============================================================
// Scan History
// ============================================================

export type ScanType = 'scheduled' | 'manual' | 'daily_briefing'
export type ScanStatus = 'running' | 'completed' | 'failed'

export interface ScanHistory {
  id: string
  user_id: string
  scan_type: ScanType
  started_at: string
  completed_at?: string

  listings_scanned: number
  new_listings_found: number
  deals_created: number
  deals_updated: number
  high_score_deals: number
  watchlist_alerts: number

  errors: ScanError[]
  status: ScanStatus
  created_at: string
}

export interface ScanError {
  source: string
  message: string
  timestamp: string
  details?: Record<string, unknown>
}

// ============================================================
// Daily Briefing
// ============================================================

export interface DealBriefing {
  id: string
  user_id: string
  briefing_date: string

  total_deals: number
  top_deals: BriefingDeal[]
  new_listings: number
  price_drops: number
  watchlist_alerts: number
  summary_text?: string

  sent_via: string[]
  sent_at?: string
  delivery_status: Record<string, string>

  created_at: string
}

export interface BriefingDeal {
  deal_id: string
  address: string
  city: string
  state: string
  list_price: number
  arv?: number
  deal_score: number
  potential_profit?: number
  distress_signals: string[]
  highlight: string
}

// ============================================================
// API Types
// ============================================================

export interface SimplyRETSProperty {
  mlsId: string
  property: {
    type: string
    subType: string
    bedrooms: number
    bathrooms: number
    area: number
    lotSize: number
    yearBuilt: number
    stories: number
    garageSpaces: number
  }
  address: {
    full: string
    city: string
    state: string
    postalCode: string
    county: string
  }
  geo: {
    lat: number
    lng: number
  }
  listPrice: number
  originalListPrice: number
  listDate: string
  mls: {
    status: string
    daysOnMarket: number
    area: string
  }
  remarks: string
  agent: {
    firstName: string
    lastName: string
    office: {
      name: string
    }
  }
  photos: string[]
  virtualTourUrl?: string
  modified: string
}

export interface PropertyRadarSearchParams {
  Criteria: PropertyRadarCriteria[]
  Fields: string[]
  Limit?: number
  Start?: number
}

export interface PropertyRadarCriteria {
  name: string
  value: string | number | boolean | string[]
}

export interface PropertyRadarPropertyResult {
  RadarID: string
  Address: string
  City: string
  State: string
  ZipCode: string
  OwnerName: string
  OwnerType: string
  OwnerOccupied: boolean
  AbsenteeOwner: boolean
  OutOfStateOwner: boolean
  CorporateOwned: boolean
  OwnerMailingAddress: string
  OwnerMailingCity: string
  OwnerMailingState: string
  OwnerMailingZip: string
  YearsOwned: number
  EstimatedValue: number
  AssessedValue: number
  TaxAmount: number
  TaxDelinquent: boolean
  TaxDelinquentAmount: number
  MortgageBalance: number
  MortgageDate: string
  MortgageRate: number
  MortgageType: string
  SecondMortgageBalance: number
  EstimatedEquity: number
  EquityPercent: number
  LTV: number
  ForeclosureStatus: string
  ForeclosureDate: string
  LisPendens: boolean
  Bankruptcy: boolean
  Probate: boolean
  Divorce: boolean
  LastSaleDate: string
  LastSalePrice: number
  Bedrooms: number
  Bathrooms: number
  SqFt: number
  LotSqFt: number
  YearBuilt: number
  PropertyType: string
}

// ============================================================
// Notification Types
// ============================================================

export interface NotificationPayload {
  type: 'daily_briefing' | 'high_score_alert' | 'price_drop_alert' | 'watchlist_alert'
  title: string
  body: string
  deals?: BriefingDeal[]
  metadata?: Record<string, unknown>
}

export type NotificationChannel = 'email' | 'telegram' | 'sms'

export interface NotificationResult {
  channel: NotificationChannel
  success: boolean
  error?: string
  message_id?: string
}
