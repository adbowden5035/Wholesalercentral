// Telegram Notification Sender

import { NOTIFICATION_CONFIG } from '../config'
import type { NotificationResult } from '@/types/deal-hunter'

/**
 * Send a Telegram message
 */
export async function sendTelegramMessage(params: {
  chatId: string
  text: string
  parseMode?: 'Markdown' | 'HTML'
}): Promise<NotificationResult> {
  const botToken = NOTIFICATION_CONFIG.telegramBotToken

  if (!botToken) {
    return {
      channel: 'telegram',
      success: false,
      error: 'Telegram bot token not configured',
    }
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: params.chatId,
          text: params.text,
          parse_mode: params.parseMode || 'Markdown',
          disable_web_page_preview: true,
        }),
      }
    )

    if (!response.ok) {
      const errorData = await response.json()
      return {
        channel: 'telegram',
        success: false,
        error: `Telegram API error: ${errorData.description || response.status}`,
      }
    }

    const data = await response.json()
    return {
      channel: 'telegram',
      success: true,
      message_id: String(data.result?.message_id || ''),
    }
  } catch (error) {
    return {
      channel: 'telegram',
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send Telegram message',
    }
  }
}
