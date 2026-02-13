// API Route: POST /api/deal-hunter/scan
// Trigger a manual scan or check if scheduled scan should run

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { runScan } from '@/lib/deal-hunter/scanner/orchestrator'
import { checkWatchlistPrices } from '@/lib/deal-hunter/scanner/price-tracker'
import { sendHighScoreAlert, sendWatchlistAlerts } from '@/lib/deal-hunter/notifications/dispatcher'
import type { ScannerSettings } from '@/types/deal-hunter'

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const authHeader = request.headers.get('Authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.split(' ')[1]
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get scanner settings
    const { data: settings, error: settingsError } = await supabase
      .from('scanner_settings')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (settingsError || !settings) {
      return NextResponse.json(
        { error: 'Scanner not configured. Please set up your scanner settings first.' },
        { status: 400 }
      )
    }

    const scannerSettings = settings as ScannerSettings

    // Parse request body
    const body = await request.json().catch(() => ({}))
    const scanType = body.scanType || 'manual'

    // Run the scan
    const result = await runScan({
      userId: user.id,
      scanType,
      settings: scannerSettings,
    })

    // Check watchlist for price changes
    const watchlistResult = await checkWatchlistPrices(user.id)

    // Send high-score alerts if configured
    if (scannerSettings.alert_on_high_score && result.highScoreDeals > 0) {
      const { data: hotDeals } = await supabase
        .from('deals')
        .select('*')
        .eq('user_id', user.id)
        .gte('deal_score', scannerSettings.high_score_threshold || 80)
        .eq('deal_status', 'new')
        .order('deal_score', { ascending: false })
        .limit(3)

      if (hotDeals) {
        for (const deal of hotDeals) {
          await sendHighScoreAlert(scannerSettings, {
            address: deal.address,
            city: deal.city,
            state: deal.state,
            listPrice: deal.list_price,
            dealScore: deal.deal_score,
            arv: deal.arv || undefined,
            potentialProfit: deal.potential_profit || undefined,
            distressSignals: deal.distress_signals || [],
          })
        }
      }
    }

    // Send watchlist alerts
    if (watchlistResult.alerts.length > 0) {
      await sendWatchlistAlerts(scannerSettings, watchlistResult.alerts)
    }

    return NextResponse.json({
      success: true,
      data: {
        scan: {
          id: result.scanId,
          listings_scanned: result.listingsScanned,
          new_listings: result.newListingsFound,
          deals_created: result.dealsCreated,
          deals_updated: result.dealsUpdated,
          high_score_deals: result.highScoreDeals,
          errors: result.errors.length,
          duration_ms: result.duration,
        },
        watchlist: {
          updated: watchlistResult.updated,
          price_drops: watchlistResult.priceDrops,
          alerts: watchlistResult.alerts.length,
        },
      },
    })
  } catch (error) {
    console.error('Scan API error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Scan failed' },
      { status: 500 }
    )
  }
}
