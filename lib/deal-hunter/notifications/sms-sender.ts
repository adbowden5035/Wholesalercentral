// SMS Notification Sender (via Twilio)

import { NOTIFICATION_CONFIG } from '../config'
import type { NotificationResult } from '@/types/deal-hunter'

/**
 * Send an SMS via Twilio
 */
export async function sendSMS(params: {
  to: string
  body: string
}): Promise<NotificationResult> {
  const { twilioAccountSid, twilioAuthToken, twilioFromNumber } = NOTIFICATION_CONFIG

  if (!twilioAccountSid || !twilioAuthToken || !twilioFromNumber) {
    return {
      channel: 'sms',
      success: false,
      error: 'Twilio credentials not configured',
    }
  }

  try {
    const authHeader = 'Basic ' + Buffer.from(
      `${twilioAccountSid}:${twilioAuthToken}`
    ).toString('base64')

    const formData = new URLSearchParams({
      To: params.to,
      From: twilioFromNumber,
      Body: params.body,
    })

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${twilioAccountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      }
    )

    if (!response.ok) {
      const errorData = await response.json()
      return {
        channel: 'sms',
        success: false,
        error: `Twilio API error: ${errorData.message || response.status}`,
      }
    }

    const data = await response.json()
    return {
      channel: 'sms',
      success: true,
      message_id: data.sid,
    }
  } catch (error) {
    return {
      channel: 'sms',
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send SMS',
    }
  }
}
