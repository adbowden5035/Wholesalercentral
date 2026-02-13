// API Route: POST /api/deal-hunter/cron
// Cron endpoint for scheduled scans and daily briefings
// Call this endpoint every hour via Vercel Cron, GitHub Actions, or external cron service

import { NextRequest, NextResponse } from 'next/server'
import { getUsersNeedingScan, runScan } from '@/lib/deal-hunter/scanner/orchestrator'
import { checkWatchlistPrices } from '@/lib/deal-hunter/scanner/price-tracker'
import { sendDailyBriefing, sendHighScoreAlert, sendWatchlistAlerts } from '@/lib/deal-hunter/notifications/dispatcher'
import { createClient } from '@supabase/supabase-js'
import type { ScannerSettings } from '@/types/deal-hunter'

export async function POST(request: NextRequest) {
  try {
    // Verify cron secret to prevent unauthorized triggering
    const cronSecret = request.headers.get('x-cron-secret')
    if (cronSecret !== process.env.CRON_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const action = body.action || 'scan' // 'scan' or 'briefing'

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    if (action === 'scan') {
      // Find all users who need a scan
      const usersToScan = await getUsersNeedingScan()
      console.log(`[Cron] Found ${usersToScan.length} users needing scan`)

      const results = []

      for (const { user_id, settings } of usersToScan) {
        try {
          // Run scan
          const scanResult = await runScan({
            userId: user_id,
            scanType: 'scheduled',
            settings,
          })

          // Check watchlist
          const watchlistResult = await checkWatchlistPrices(user_id)

          // Send alerts
          if (settings.alert_on_high_score && scanResult.highScoreDeals > 0) {
            const { data: hotDeals } = await supabase
              .from('deals')
              .select('*')
              .eq('user_id', user_id)
              .gte('deal_score', settings.high_score_threshold || 80)
              .eq('deal_status', 'new')
              .order('deal_score', { ascending: false })
              .limit(3)

            if (hotDeals) {
              for (const deal of hotDeals) {
                await sendHighScoreAlert(settings, {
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
            await sendWatchlistAlerts(settings, watchlistResult.alerts)
          }

          results.push({
            user_id,
            scan: scanResult,
            watchlist: watchlistResult,
          })
        } catch (error) {
          console.error(`[Cron] Scan failed for user ${user_id}:`, error)
          results.push({
            user_id,
            error: error instanceof Error ? error.message : 'Scan failed',
          })
        }
      }

      return NextResponse.json({
        success: true,
        action: 'scan',
        users_processed: results.length,
        results,
      })
    } else if (action === 'briefing') {
      // Send daily briefings
      const { data: allSettings } = await supabase
        .from('scanner_settings')
        .select('*')
        .eq('scan_enabled', true)

      if (!allSettings || allSettings.length === 0) {
        return NextResponse.json({
          success: true,
          action: 'briefing',
          message: 'No users with active scanners',
        })
      }

      const results = []

      for (const settings of allSettings) {
        try {
          const notificationResults = await sendDailyBriefing(
            settings.user_id,
            settings as ScannerSettings
          )
          results.push({
            user_id: settings.user_id,
            channels: notificationResults.map(r => ({
              channel: r.channel,
              success: r.success,
            })),
          })
        } catch (error) {
          console.error(`[Cron] Briefing failed for user ${settings.user_id}:`, error)
          results.push({
            user_id: settings.user_id,
            error: error instanceof Error ? error.message : 'Briefing failed',
          })
        }
      }

      return NextResponse.json({
        success: true,
        action: 'briefing',
        users_processed: results.length,
        results,
      })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Cron error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Cron job failed' },
      { status: 500 }
    )
  }
}

// Vercel Cron configuration
export const runtime = 'nodejs'
export const maxDuration = 300 // 5 minutes max for cron
