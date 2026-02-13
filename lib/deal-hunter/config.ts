// Deal Hunter Bot - Configuration

import type { ScoringWeights, PropertyCondition } from '@/types/deal-hunter'

// ============================================================
// API Configuration
// ============================================================

export const MLS_CONFIG = {
  // SimplyRETS API
  baseUrl: process.env.SIMPLYRETS_API_URL || 'https://api.simplyrets.com',
  apiKey: process.env.SIMPLYRETS_API_KEY || '',
  apiSecret: process.env.SIMPLYRETS_API_SECRET || '',

  // Rate limiting
  maxRequestsPerMinute: 60,
  requestDelayMs: 1000,

  // Data freshness
  maxListingAgeHours: 168, // 7 days before re-fetching
} as const

export const PROPERTY_RADAR_CONFIG = {
  baseUrl: process.env.PROPERTY_RADAR_API_URL || 'https://api.propertyradar.com/v1',
  apiToken: process.env.PROPERTY_RADAR_API_TOKEN || '',

  // Rate limiting
  maxRequestsPerMinute: 30,
  requestDelayMs: 2000,

  // Default fields to request
  defaultFields: [
    'RadarID', 'Address', 'City', 'State', 'ZipCode',
    'OwnerName', 'OwnerType', 'OwnerOccupied', 'AbsenteeOwner',
    'OutOfStateOwner', 'CorporateOwned',
    'OwnerMailingAddress', 'OwnerMailingCity', 'OwnerMailingState', 'OwnerMailingZip',
    'YearsOwned', 'EstimatedValue', 'AssessedValue',
    'TaxAmount', 'TaxDelinquent', 'TaxDelinquentAmount',
    'MortgageBalance', 'MortgageDate', 'MortgageRate', 'MortgageType',
    'SecondMortgageBalance', 'EstimatedEquity', 'EquityPercent', 'LTV',
    'ForeclosureStatus', 'ForeclosureDate', 'LisPendens',
    'Bankruptcy', 'Probate', 'Divorce',
    'LastSaleDate', 'LastSalePrice',
    'Bedrooms', 'Bathrooms', 'SqFt', 'LotSqFt', 'YearBuilt', 'PropertyType',
  ],
} as const

// ============================================================
// Notification Configuration
// ============================================================

export const NOTIFICATION_CONFIG = {
  // Email (Resend or SendGrid)
  emailProvider: process.env.EMAIL_PROVIDER || 'resend',
  emailApiKey: process.env.EMAIL_API_KEY || '',
  emailFrom: process.env.EMAIL_FROM || 'deals@yourdomain.com',

  // Telegram
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',

  // SMS (Twilio)
  twilioAccountSid: process.env.TWILIO_ACCOUNT_SID || '',
  twilioAuthToken: process.env.TWILIO_AUTH_TOKEN || '',
  twilioFromNumber: process.env.TWILIO_FROM_NUMBER || '',
} as const

// ============================================================
// Deal Scoring Weights (total = 100)
// ============================================================

export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  price_to_arv: 25,        // How far below ARV (biggest factor)
  equity: 15,               // Owner equity percentage
  motivation_signals: 15,   // Distress/motivation indicators
  market_conditions: 10,    // DOM, absorption rate, etc.
  property_condition: 10,   // Condition from keywords/photos
  location: 5,              // Market desirability
  days_on_market: 8,        // Longer DOM = more motivated
  price_drops: 7,           // Number and size of price reductions
  owner_situation: 5,       // Absentee, out-of-state, etc.
}

// ============================================================
// Repair Cost Estimates (per sqft by condition)
// ============================================================

export const REPAIR_COSTS_PER_SQFT: Record<PropertyCondition, { low: number; mid: number; high: number }> = {
  excellent: { low: 0, mid: 5, high: 10 },
  good: { low: 5, mid: 15, high: 25 },
  fair: { low: 15, mid: 30, high: 45 },
  poor: { low: 35, mid: 55, high: 75 },
  distressed: { low: 55, mid: 80, high: 110 },
}

// Itemized repair costs (average ranges)
export const REPAIR_ITEM_COSTS = {
  roof: { low: 5000, mid: 9000, high: 15000 },
  hvac: { low: 3000, mid: 6000, high: 12000 },
  plumbing: { low: 2000, mid: 5000, high: 15000 },
  electrical: { low: 2000, mid: 5000, high: 12000 },
  foundation: { low: 3000, mid: 8000, high: 25000 },
  exterior: { low: 2000, mid: 5000, high: 12000 },
  interior_paint: { low: 1500, mid: 3500, high: 7000 },
  flooring: { low: 2000, mid: 5000, high: 12000 },
  kitchen: { low: 5000, mid: 15000, high: 35000 },
  bathrooms: { low: 3000, mid: 8000, high: 20000 },
  windows: { low: 2000, mid: 5000, high: 12000 },
  landscaping: { low: 1000, mid: 3000, high: 8000 },
} as const

// Contingency percentage on top of repair estimates
export const REPAIR_CONTINGENCY_PERCENTAGE = 10

// ============================================================
// ARV / Comp Analysis Configuration
// ============================================================

export const COMP_CONFIG = {
  // Search radius for comps (miles)
  maxRadiusMiles: 1.0,
  fallbackRadiusMiles: 2.0,

  // Time range for comps
  maxSaleAgeDays: 180,      // 6 months
  fallbackSaleAgeDays: 365, // 1 year

  // Property matching tolerances
  bedroomTolerance: 1,
  bathroomTolerance: 1,
  sqftTolerancePercent: 20,
  yearBuiltTolerance: 15,

  // Minimum comps needed
  minComps: 3,
  maxComps: 10,
  idealComps: 5,

  // Adjustment amounts per unit difference
  adjustments: {
    perBedroom: 5000,
    perBathroom: 3000,
    perSqft: 50,
    perYearBuilt: 500,
    perGarageSpace: 5000,
    poolAdjustment: 10000,
    conditionAdjustment: {
      excellent: 15000,
      good: 5000,
      fair: 0,
      poor: -10000,
      distressed: -25000,
    },
  },

  // Confidence thresholds
  confidenceThresholds: {
    high: 80,    // 5+ close comps
    medium: 60,  // 3-4 comps or wider search
    low: 40,     // < 3 comps or very wide search
  },
} as const

// ============================================================
// Wholesale-Specific Keywords
// ============================================================

export const MOTIVATION_KEYWORDS = [
  'motivated', 'must sell', 'bring all offers', 'as-is', 'as is',
  'handyman', 'fixer', 'fixer-upper', 'needs work', 'needs tlc',
  'tlc', 'estate sale', 'estate', 'probate', 'divorce',
  'vacant', 'vacate', 'distressed', 'investor special',
  'investor', 'wholesale', 'cash only', 'cash preferred',
  'below market', 'reduced', 'price reduced', 'drastic reduction',
  'foreclosure', 'pre-foreclosure', 'short sale', 'bank owned', 'reo',
  'relocating', 'relocation', 'job transfer',
  'fire damage', 'water damage', 'mold', 'foundation issues',
  'seller motivated', 'quick close', 'immediate possession',
  'no repairs', 'sold where is', 'tear down', 'land value',
] as const

// Keywords indicating good condition (inverse signal)
export const GOOD_CONDITION_KEYWORDS = [
  'renovated', 'remodeled', 'updated', 'upgraded', 'move-in ready',
  'turnkey', 'like new', 'brand new', 'pristine', 'immaculate',
  'designer', 'custom', 'luxury', 'high-end', 'top of the line',
] as const

// ============================================================
// Property Type Mapping
// ============================================================

export const PROPERTY_TYPE_MAP: Record<string, string> = {
  'RES': 'single_family',
  'residential': 'single_family',
  'single family': 'single_family',
  'single_family': 'single_family',
  'sfr': 'single_family',
  'condo': 'condo',
  'condominium': 'condo',
  'townhouse': 'townhouse',
  'townhome': 'townhouse',
  'multi family': 'multi_family',
  'multi_family': 'multi_family',
  'multifamily': 'multi_family',
  'duplex': 'multi_family',
  'triplex': 'multi_family',
  'fourplex': 'multi_family',
  'land': 'land',
  'vacant land': 'land',
  'mobile': 'mobile',
  'manufactured': 'mobile',
} as const

// ============================================================
// Scanner Configuration
// ============================================================

export const SCANNER_CONFIG = {
  // Default scan interval
  defaultIntervalHours: 3,
  minIntervalHours: 1,
  maxIntervalHours: 12,

  // Batch processing
  batchSize: 50,
  maxListingsPerScan: 500,

  // Deal thresholds
  defaultMinDealScore: 60,
  highScoreThreshold: 80,

  // 70% rule default
  defaultMaxArvPercentage: 70,

  // Default wholesale assignment fee
  defaultWholesaleFee: 10000,
} as const
