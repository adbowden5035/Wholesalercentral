// Price Drop Tracker & Watch List Manager
// Monitors passed deals and watchlist items for price changes

import { createClient } from '@supabase/supabase-js'
import type {
  WatchlistItem,
  Deal,
  MLSListing,
  PriceChange,
} from '@/types/deal-hunter'

/**
 * Add a deal to the watch list
 */
export async function addToWatchlist(params: {
  userId: string
  dealId: string
  watchReason: string
  targetPrice?: number
}): Promise<WatchlistItem | null> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // Get the deal details
  const { data: deal } = await supabase
    .from('deals')
    .select('*')
    .eq('id', params.dealId)
    .eq('user_id', params.userId)
    .single()

  if (!deal) return null

  const { data: watchItem, error } = await supabase
    .from('deal_watchlist')
    .upsert(
      {
        user_id: params.userId,
        deal_id: params.dealId,
        mls_listing_id: deal.mls_listing_id,
        watch_reason: params.watchReason,
        target_price: params.targetPrice,
        price_at_watch: deal.list_price,
        current_price: deal.list_price,
        price_changes: [],
        total_price_drop: 0,
        total_price_drop_pct: 0,
        is_active: true,
        alert_sent: false,
      },
      { onConflict: 'user_id,deal_id' }
    )
    .select()
    .single()

  if (error) {
    console.error('Failed to add to watchlist:', error)
    return null
  }

  return watchItem as WatchlistItem
}

/**
 * Remove a deal from the watch list
 */
export async function removeFromWatchlist(params: {
  userId: string
  watchlistId: string
}): Promise<boolean> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { error } = await supabase
    .from('deal_watchlist')
    .update({ is_active: false })
    .eq('id', params.watchlistId)
    .eq('user_id', params.userId)

  return !error
}

/**
 * Check all active watchlist items for price changes
 */
export async function checkWatchlistPrices(userId: string): Promise<{
  updated: number
  priceDrops: number
  alerts: WatchlistAlert[]
}> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // Get active watchlist items with their MLS listings
  const { data: watchItems } = await supabase
    .from('deal_watchlist')
    .select(`
      *,
      mls_listing:mls_listings(*)
    `)
    .eq('user_id', userId)
    .eq('is_active', true)

  if (!watchItems || watchItems.length === 0) {
    return { updated: 0, priceDrops: 0, alerts: [] }
  }

  let updated = 0
  let priceDrops = 0
  const alerts: WatchlistAlert[] = []

  for (const item of watchItems) {
    const mlsListing = item.mls_listing as MLSListing | null
    if (!mlsListing) continue

    const currentPrice = mlsListing.list_price
    const previousPrice = item.current_price

    // Check if price changed
    if (currentPrice !== previousPrice) {
      const priceChange: PriceChange = {
        date: new Date().toISOString().split('T')[0],
        price: currentPrice,
        change: currentPrice - previousPrice,
        change_pct: previousPrice > 0
          ? Math.round(((currentPrice - previousPrice) / previousPrice) * 10000) / 100
          : 0,
      }

      const existingChanges = (item.price_changes || []) as PriceChange[]
      const allChanges = [...existingChanges, priceChange]

      const totalDrop = item.price_at_watch - currentPrice
      const totalDropPct = item.price_at_watch > 0
        ? Math.round((totalDrop / item.price_at_watch) * 10000) / 100
        : 0

      // Update watchlist item
      await supabase
        .from('deal_watchlist')
        .update({
          current_price: currentPrice,
          price_changes: allChanges,
          total_price_drop: totalDrop,
          total_price_drop_pct: totalDropPct,
          last_checked_at: new Date().toISOString(),
          alert_sent: false, // Reset alert flag for new change
        })
        .eq('id', item.id)

      updated++

      if (currentPrice < previousPrice) {
        priceDrops++

        // Check if price dropped to target
        const hitTarget = item.target_price && currentPrice <= item.target_price

        alerts.push({
          watchlistItemId: item.id,
          dealId: item.deal_id,
          address: mlsListing.address || 'Unknown',
          previousPrice,
          currentPrice,
          priceChange: currentPrice - previousPrice,
          priceChangePct: priceChange.change_pct,
          totalDropFromWatch: totalDrop,
          totalDropPct,
          hitTarget: hitTarget || false,
          targetPrice: item.target_price,
        })
      }
    } else {
      // Just update the last checked timestamp
      await supabase
        .from('deal_watchlist')
        .update({ last_checked_at: new Date().toISOString() })
        .eq('id', item.id)
    }
  }

  return { updated, priceDrops, alerts }
}

/**
 * Auto-watch deals that are passed on
 */
export async function autoWatchPassedDeal(params: {
  userId: string
  dealId: string
}): Promise<void> {
  await addToWatchlist({
    userId: params.userId,
    dealId: params.dealId,
    watchReason: 'auto: deal passed on, monitoring for price drops',
  })
}

/**
 * Get watchlist items for a user
 */
export async function getWatchlist(params: {
  userId: string
  activeOnly?: boolean
  limit?: number
  offset?: number
}): Promise<{ items: WatchlistItem[]; total: number }> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  let query = supabase
    .from('deal_watchlist')
    .select('*, deal:deals(*)', { count: 'exact' })
    .eq('user_id', params.userId)
    .order('created_at', { ascending: false })

  if (params.activeOnly !== false) {
    query = query.eq('is_active', true)
  }

  if (params.limit) {
    query = query.limit(params.limit)
  }

  if (params.offset) {
    query = query.range(params.offset, params.offset + (params.limit || 20) - 1)
  }

  const { data, count, error } = await query

  if (error) {
    console.error('Failed to fetch watchlist:', error)
    return { items: [], total: 0 }
  }

  return {
    items: (data || []) as unknown as WatchlistItem[],
    total: count || 0,
  }
}

// Types for this module
export interface WatchlistAlert {
  watchlistItemId: string
  dealId: string
  address: string
  previousPrice: number
  currentPrice: number
  priceChange: number
  priceChangePct: number
  totalDropFromWatch: number
  totalDropPct: number
  hitTarget: boolean
  targetPrice?: number
}
