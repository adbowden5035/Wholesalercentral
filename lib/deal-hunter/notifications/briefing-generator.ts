// Daily Briefing Generator
// Compiles deal data into a formatted daily brief

import { createClient } from '@supabase/supabase-js'
import { classifyDealScore } from '../analysis/deal-scorer'
import type {
  Deal,
  BriefingDeal,
  DealBriefing,
  WatchlistItem,
} from '@/types/deal-hunter'

/**
 * Generate a daily deal briefing for a user
 */
export async function generateDailyBriefing(userId: string): Promise<DealBriefing | null> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const today = new Date().toISOString().split('T')[0]

  // Check if briefing already exists for today
  const { data: existing } = await supabase
    .from('deal_briefings')
    .select('*')
    .eq('user_id', userId)
    .eq('briefing_date', today)
    .single()

  if (existing) return existing as unknown as DealBriefing

  // Get top deals (score >= 50, ordered by score)
  const { data: topDeals } = await supabase
    .from('deals')
    .select('*')
    .eq('user_id', userId)
    .gte('deal_score', 50)
    .in('deal_status', ['new', 'reviewing'])
    .order('deal_score', { ascending: false })
    .limit(10)

  // Get new listings from last 24 hours
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { data: newDeals, count: newListingsCount } = await supabase
    .from('deals')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .gte('first_seen_at', yesterday)

  // Get price drops from watchlist
  const { data: priceDrops } = await supabase
    .from('deal_watchlist')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .gt('total_price_drop', 0)

  // Get watchlist alerts
  const { data: watchlistAlerts } = await supabase
    .from('deal_watchlist')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .eq('alert_sent', false)
    .gt('total_price_drop', 0)

  // Format top deals for briefing
  const briefingDeals: BriefingDeal[] = (topDeals || []).map((deal: Deal) => {
    const classification = classifyDealScore(deal.deal_score)
    return {
      deal_id: deal.id,
      address: deal.address,
      city: deal.city,
      state: deal.state,
      list_price: deal.list_price,
      arv: deal.arv || undefined,
      deal_score: deal.deal_score,
      potential_profit: deal.potential_profit || undefined,
      distress_signals: deal.distress_signals || [],
      highlight: buildDealHighlight(deal, classification.label),
    }
  })

  // Generate summary text
  const summaryText = buildSummaryText({
    topDeals: briefingDeals,
    newListings: newListingsCount || 0,
    priceDropCount: priceDrops?.length || 0,
    watchlistAlertCount: watchlistAlerts?.length || 0,
  })

  // Save briefing
  const { data: briefing, error } = await supabase
    .from('deal_briefings')
    .insert({
      user_id: userId,
      briefing_date: today,
      total_deals: topDeals?.length || 0,
      top_deals: briefingDeals,
      new_listings: newListingsCount || 0,
      price_drops: priceDrops?.length || 0,
      watchlist_alerts: watchlistAlerts?.length || 0,
      summary_text: summaryText,
    })
    .select()
    .single()

  if (error) {
    console.error('Failed to save briefing:', error)
    return null
  }

  return briefing as unknown as DealBriefing
}

/**
 * Build a highlight summary for a single deal
 */
function buildDealHighlight(deal: Deal, scoreLabel: string): string {
  const parts: string[] = [scoreLabel]

  if (deal.arv && deal.list_price) {
    const arvPct = Math.round((deal.list_price / deal.arv) * 100)
    parts.push(`${arvPct}% of ARV`)
  }

  if (deal.potential_profit) {
    parts.push(`~$${formatNumber(deal.potential_profit)} potential profit`)
  }

  if (deal.distress_signals && deal.distress_signals.length > 0) {
    parts.push(deal.distress_signals.slice(0, 2).join(', '))
  }

  return parts.join(' | ')
}

/**
 * Build the daily summary text
 */
function buildSummaryText(params: {
  topDeals: BriefingDeal[]
  newListings: number
  priceDropCount: number
  watchlistAlertCount: number
}): string {
  const lines: string[] = []

  lines.push('=== DAILY DEAL BRIEF ===')
  lines.push(`Date: ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`)
  lines.push('')

  // Quick stats
  lines.push(`New listings found: ${params.newListings}`)
  lines.push(`Top scoring deals: ${params.topDeals.length}`)
  lines.push(`Price drops on watch list: ${params.priceDropCount}`)
  lines.push(`Watch list alerts: ${params.watchlistAlertCount}`)
  lines.push('')

  // Top deals
  if (params.topDeals.length > 0) {
    lines.push('--- TOP DEALS ---')
    lines.push('')

    for (let i = 0; i < params.topDeals.length; i++) {
      const deal = params.topDeals[i]
      const classification = classifyDealScore(deal.deal_score)

      lines.push(`${i + 1}. ${deal.address}, ${deal.city}, ${deal.state}`)
      lines.push(`   Score: ${deal.deal_score}/100 (${classification.label})`)
      lines.push(`   List: $${formatNumber(deal.list_price)}${deal.arv ? ` | ARV: $${formatNumber(deal.arv)}` : ''}`)
      if (deal.potential_profit) {
        lines.push(`   Potential Profit: $${formatNumber(deal.potential_profit)}`)
      }
      if (deal.distress_signals.length > 0) {
        lines.push(`   Signals: ${deal.distress_signals.join(', ')}`)
      }
      lines.push('')
    }
  } else {
    lines.push('No deals meeting your criteria today.')
    lines.push('')
  }

  lines.push('---')
  lines.push('Adjust your criteria in Scanner Settings to refine results.')

  return lines.join('\n')
}

/**
 * Format the briefing as HTML for email
 */
export function formatBriefingHTML(briefing: DealBriefing): string {
  const deals = briefing.top_deals || []

  let html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h1 style="color: #1a1a2e; border-bottom: 3px solid #e94560; padding-bottom: 10px;">
        Daily Deal Brief
      </h1>
      <p style="color: #666; font-size: 14px;">
        ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </p>

      <div style="display: flex; gap: 10px; margin: 20px 0; flex-wrap: wrap;">
        <div style="background: #f0f9ff; padding: 12px 16px; border-radius: 8px; flex: 1; min-width: 100px; text-align: center;">
          <div style="font-size: 24px; font-weight: bold; color: #1a1a2e;">${briefing.total_deals}</div>
          <div style="font-size: 12px; color: #666;">Top Deals</div>
        </div>
        <div style="background: #f0fff4; padding: 12px 16px; border-radius: 8px; flex: 1; min-width: 100px; text-align: center;">
          <div style="font-size: 24px; font-weight: bold; color: #1a1a2e;">${briefing.new_listings}</div>
          <div style="font-size: 12px; color: #666;">New Listings</div>
        </div>
        <div style="background: #fff5f5; padding: 12px 16px; border-radius: 8px; flex: 1; min-width: 100px; text-align: center;">
          <div style="font-size: 24px; font-weight: bold; color: #1a1a2e;">${briefing.price_drops}</div>
          <div style="font-size: 12px; color: #666;">Price Drops</div>
        </div>
      </div>
  `

  if (deals.length > 0) {
    html += '<h2 style="color: #1a1a2e; margin-top: 30px;">Top Scoring Deals</h2>'

    for (const deal of deals) {
      const classification = classifyDealScore(deal.deal_score)

      html += `
        <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 12px; border-left: 4px solid ${classification.color};">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <strong style="font-size: 16px; color: #1a1a2e;">${deal.address}</strong>
            <span style="background: ${classification.color}; color: white; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: bold;">
              ${deal.deal_score}/100
            </span>
          </div>
          <div style="color: #666; font-size: 14px; margin-bottom: 4px;">
            ${deal.city}, ${deal.state}
          </div>
          <div style="display: flex; gap: 16px; font-size: 14px; margin-top: 8px;">
            <span><strong>List:</strong> $${formatNumber(deal.list_price)}</span>
            ${deal.arv ? `<span><strong>ARV:</strong> $${formatNumber(deal.arv)}</span>` : ''}
            ${deal.potential_profit ? `<span style="color: #22c55e;"><strong>Profit:</strong> $${formatNumber(deal.potential_profit)}</span>` : ''}
          </div>
          ${deal.distress_signals.length > 0 ? `
            <div style="margin-top: 8px;">
              ${deal.distress_signals.slice(0, 3).map(s =>
                `<span style="background: #fef2f2; color: #dc2626; padding: 2px 8px; border-radius: 4px; font-size: 12px; margin-right: 4px;">${s}</span>`
              ).join('')}
            </div>
          ` : ''}
        </div>
      `
    }
  } else {
    html += '<p style="color: #666; padding: 20px; text-align: center;">No deals meeting your criteria today.</p>'
  }

  html += `
      <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #999; font-size: 12px;">
        Deal Hunter Bot | Adjust criteria in your Scanner Settings
      </div>
    </div>
  `

  return html
}

/**
 * Format briefing for Telegram (Markdown)
 */
export function formatBriefingTelegram(briefing: DealBriefing): string {
  const deals = briefing.top_deals || []
  const lines: string[] = []

  lines.push('*Daily Deal Brief*')
  lines.push(`_${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}_`)
  lines.push('')
  lines.push(`New: ${briefing.new_listings} | Top Deals: ${briefing.total_deals} | Drops: ${briefing.price_drops}`)
  lines.push('')

  if (deals.length > 0) {
    for (let i = 0; i < Math.min(deals.length, 5); i++) {
      const deal = deals[i]
      const classification = classifyDealScore(deal.deal_score)
      lines.push(`*${i + 1}. ${deal.address}*`)
      lines.push(`${classification.emoji} Score: ${deal.deal_score} | $${formatNumber(deal.list_price)}`)
      if (deal.arv) {
        lines.push(`ARV: $${formatNumber(deal.arv)}`)
      }
      if (deal.potential_profit) {
        lines.push(`Profit: $${formatNumber(deal.potential_profit)}`)
      }
      lines.push('')
    }
  } else {
    lines.push('No deals meeting your criteria today.')
  }

  return lines.join('\n')
}

/**
 * Format briefing for SMS (short text)
 */
export function formatBriefingSMS(briefing: DealBriefing): string {
  const deals = briefing.top_deals || []

  if (deals.length === 0) {
    return `Deal Hunter: No new deals today. ${briefing.new_listings} listings scanned.`
  }

  const topDeal = deals[0]
  const lines: string[] = []

  lines.push(`Deal Hunter: ${deals.length} deals found!`)
  lines.push(`#1: ${topDeal.address} - $${formatNumber(topDeal.list_price)} (Score: ${topDeal.deal_score})`)
  if (topDeal.potential_profit) {
    lines.push(`Est. profit: $${formatNumber(topDeal.potential_profit)}`)
  }
  if (deals.length > 1) {
    lines.push(`+${deals.length - 1} more deals. Check your dashboard.`)
  }

  return lines.join('\n')
}

function formatNumber(n: number): string {
  return n.toLocaleString('en-US')
}
