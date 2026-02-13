// Deal Hunter Bot - Module Barrel Export

// MLS Client
export { MLSClient, createMLSClient } from './mls/client'
export {
  normalizePropertyType,
  extractConditionKeywords,
  normalizeAddress,
  addressesMatch,
} from './mls/normalize'

// PropertyRadar Client
export { PropertyRadarClient, createPropertyRadarClient } from './property-radar/client'

// Analysis
export { filterListings, filterSingleListing, calculateMotivationScore, collectDistressSignals } from './analysis/filtering-engine'
export { calculateARV } from './analysis/arv-calculator'
export { estimateRepairs, assessCondition } from './analysis/repair-estimator'
export { scoreDeal, classifyDealScore, calculate70PercentRule } from './analysis/deal-scorer'

// Scanner
export { runScan, shouldRunScan, getUsersNeedingScan } from './scanner/orchestrator'
export { addToWatchlist, removeFromWatchlist, checkWatchlistPrices, getWatchlist, autoWatchPassedDeal } from './scanner/price-tracker'

// Notifications
export { generateDailyBriefing, formatBriefingHTML, formatBriefingTelegram, formatBriefingSMS } from './notifications/briefing-generator'
export { sendDailyBriefing, sendHighScoreAlert, sendWatchlistAlerts } from './notifications/dispatcher'
export { sendEmail } from './notifications/email-sender'
export { sendTelegramMessage } from './notifications/telegram-sender'
export { sendSMS } from './notifications/sms-sender'

// Config
export { SCANNER_CONFIG, DEFAULT_SCORING_WEIGHTS, MOTIVATION_KEYWORDS } from './config'
