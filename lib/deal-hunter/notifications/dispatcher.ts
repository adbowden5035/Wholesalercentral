// Notification Dispatcher
// Sends notifications across all configured channels

import { createClient } from '@supabase/supabase-js'
import { sendEmail } from './email-sender'
import { sendTelegramMessage } from './telegram-sender'
import { sendSMS } from './sms-sender'
import {
  generateDailyBriefing,
  formatBriefingHTML,
  formatBriefingTelegram,
  formatBriefingSMS,
} from './briefing-generator'
import type {
  ScannerSettings,
  NotificationPayload,
  NotificationResult,
  NotificationChannel,
  DealBriefing,
} from '@/types/deal-hunter'
import type { WatchlistAlert } from '../scanner/price-tracker'

/**
 * Send daily briefing to all configured channels
 */
export async function sendDailyBriefing(
  userId: string,
  settings: ScannerSettings
): Promise<NotificationResult[]> {
  const briefing = await generateDailyBriefing(userId)
  if (!briefing) return []

  const results: NotificationResult[] = []
  const sentVia: string[] = []

  // Send via email
  if (settings.notification_email) {
    const html = formatBriefingHTML(briefing)
    const result = await sendEmail({
      to: settings.notification_email,
      subject: `Deal Hunter: ${briefing.total_deals} deals found - ${new Date().toLocaleDateString()}`,
      html,
      text: briefing.summary_text || undefined,
    })
    results.push(result)
    if (result.success) sentVia.push('email')
  }

  // Send via Telegram
  if (settings.notification_telegram_chat_id) {
    const text = formatBriefingTelegram(briefing)
    const result = await sendTelegramMessage({
      chatId: settings.notification_telegram_chat_id,
      text,
    })
    results.push(result)
    if (result.success) sentVia.push('telegram')
  }

  // Send via SMS
  if (settings.notification_sms_phone) {
    const text = formatBriefingSMS(briefing)
    const result = await sendSMS({
      to: settings.notification_sms_phone,
      body: text,
    })
    results.push(result)
    if (result.success) sentVia.push('sms')
  }

  // Update briefing with delivery status
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const deliveryStatus: Record<string, string> = {}
  for (const result of results) {
    deliveryStatus[result.channel] = result.success ? 'delivered' : `failed: ${result.error}`
  }

  await supabase
    .from('deal_briefings')
    .update({
      sent_via: sentVia,
      sent_at: new Date().toISOString(),
      delivery_status: deliveryStatus,
    })
    .eq('id', briefing.id)

  return results
}

/**
 * Send high-score deal alert
 */
export async function sendHighScoreAlert(
  settings: ScannerSettings,
  deal: {
    address: string
    city: string
    state: string
    listPrice: number
    dealScore: number
    arv?: number
    potentialProfit?: number
    distressSignals: string[]
  }
): Promise<NotificationResult[]> {
  const results: NotificationResult[] = []

  const subject = `Hot Deal Alert: Score ${deal.dealScore}/100 - ${deal.address}`
  const body = [
    `NEW HIGH-SCORE DEAL FOUND`,
    ``,
    `Address: ${deal.address}, ${deal.city}, ${deal.state}`,
    `Score: ${deal.dealScore}/100`,
    `List Price: $${deal.listPrice.toLocaleString()}`,
    deal.arv ? `ARV: $${deal.arv.toLocaleString()}` : '',
    deal.potentialProfit ? `Est. Profit: $${deal.potentialProfit.toLocaleString()}` : '',
    deal.distressSignals.length > 0 ? `Signals: ${deal.distressSignals.join(', ')}` : '',
    ``,
    `Check your Deal Hunter dashboard for full details.`,
  ].filter(Boolean).join('\n')

  // Email
  if (settings.notification_email) {
    const html = `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #ef4444;">Hot Deal Alert</h2>
        <p style="font-size: 18px; font-weight: bold;">${deal.address}</p>
        <p>${deal.city}, ${deal.state}</p>
        <div style="background: #fef2f2; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <div style="font-size: 32px; font-weight: bold; color: #ef4444;">${deal.dealScore}/100</div>
          <div>Deal Score</div>
        </div>
        <p><strong>List Price:</strong> $${deal.listPrice.toLocaleString()}</p>
        ${deal.arv ? `<p><strong>ARV:</strong> $${deal.arv.toLocaleString()}</p>` : ''}
        ${deal.potentialProfit ? `<p><strong>Est. Profit:</strong> <span style="color: #22c55e;">$${deal.potentialProfit.toLocaleString()}</span></p>` : ''}
        ${deal.distressSignals.length > 0 ? `<p><strong>Signals:</strong> ${deal.distressSignals.join(', ')}</p>` : ''}
      </div>
    `
    results.push(await sendEmail({ to: settings.notification_email, subject, html, text: body }))
  }

  // Telegram
  if (settings.notification_telegram_chat_id) {
    const telegramText = `*${subject}*\n\n${body}`
    results.push(await sendTelegramMessage({
      chatId: settings.notification_telegram_chat_id,
      text: telegramText,
    }))
  }

  // SMS
  if (settings.notification_sms_phone) {
    results.push(await sendSMS({ to: settings.notification_sms_phone, body: body.substring(0, 160) }))
  }

  return results
}

/**
 * Send watchlist price drop alerts
 */
export async function sendWatchlistAlerts(
  settings: ScannerSettings,
  alerts: WatchlistAlert[]
): Promise<NotificationResult[]> {
  if (alerts.length === 0) return []

  const results: NotificationResult[] = []

  const subject = `Price Drop Alert: ${alerts.length} watched ${alerts.length === 1 ? 'property' : 'properties'} changed`
  const body = alerts.map(alert => {
    const lines = [
      `${alert.address}`,
      `  Price: $${alert.currentPrice.toLocaleString()} (was $${alert.previousPrice.toLocaleString()})`,
      `  Change: $${Math.abs(alert.priceChange).toLocaleString()} (${alert.priceChangePct.toFixed(1)}%)`,
      `  Total drop since watch: ${alert.totalDropPct.toFixed(1)}%`,
    ]
    if (alert.hitTarget) {
      lines.push(`  ** HIT TARGET PRICE of $${alert.targetPrice?.toLocaleString()} **`)
    }
    return lines.join('\n')
  }).join('\n\n')

  // Email
  if (settings.notification_email) {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #f97316;">Watch List Price Drops</h2>
        ${alerts.map(alert => `
          <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 12px; ${alert.hitTarget ? 'border-color: #22c55e; background: #f0fff4;' : ''}">
            <strong>${alert.address}</strong>
            <div style="margin-top: 8px;">
              <span style="color: #ef4444; font-size: 18px;">$${alert.currentPrice.toLocaleString()}</span>
              <span style="color: #999; text-decoration: line-through; margin-left: 8px;">$${alert.previousPrice.toLocaleString()}</span>
            </div>
            <div style="color: #666; font-size: 14px; margin-top: 4px;">
              Total drop: ${alert.totalDropPct.toFixed(1)}% since added to watch list
            </div>
            ${alert.hitTarget ? '<div style="color: #22c55e; font-weight: bold; margin-top: 8px;">TARGET PRICE REACHED!</div>' : ''}
          </div>
        `).join('')}
      </div>
    `
    results.push(await sendEmail({ to: settings.notification_email, subject, html, text: body }))
  }

  // Telegram
  if (settings.notification_telegram_chat_id) {
    results.push(await sendTelegramMessage({
      chatId: settings.notification_telegram_chat_id,
      text: `*${subject}*\n\n${body}`,
    }))
  }

  // SMS (abbreviated)
  if (settings.notification_sms_phone) {
    const smsBody = alerts.length === 1
      ? `Price Drop: ${alerts[0].address} now $${alerts[0].currentPrice.toLocaleString()} (${alerts[0].priceChangePct.toFixed(1)}% drop)`
      : `${alerts.length} watched properties dropped in price. Check your dashboard.`
    results.push(await sendSMS({ to: settings.notification_sms_phone, body: smsBody }))
  }

  return results
}
