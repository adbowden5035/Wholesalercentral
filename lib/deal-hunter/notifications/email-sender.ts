// Email Notification Sender
// Supports Resend and SendGrid

import { NOTIFICATION_CONFIG } from '../config'
import type { NotificationResult } from '@/types/deal-hunter'

/**
 * Send an email notification
 */
export async function sendEmail(params: {
  to: string
  subject: string
  html: string
  text?: string
}): Promise<NotificationResult> {
  const provider = NOTIFICATION_CONFIG.emailProvider

  try {
    if (provider === 'resend') {
      return await sendViaResend(params)
    } else if (provider === 'sendgrid') {
      return await sendViaSendGrid(params)
    } else {
      return {
        channel: 'email',
        success: false,
        error: `Unknown email provider: ${provider}`,
      }
    }
  } catch (error) {
    return {
      channel: 'email',
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send email',
    }
  }
}

/**
 * Send email via Resend API
 */
async function sendViaResend(params: {
  to: string
  subject: string
  html: string
  text?: string
}): Promise<NotificationResult> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${NOTIFICATION_CONFIG.emailApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: NOTIFICATION_CONFIG.emailFrom,
      to: [params.to],
      subject: params.subject,
      html: params.html,
      text: params.text,
    }),
  })

  if (!response.ok) {
    const errorData = await response.text()
    return {
      channel: 'email',
      success: false,
      error: `Resend API error: ${response.status} - ${errorData}`,
    }
  }

  const data = await response.json()
  return {
    channel: 'email',
    success: true,
    message_id: data.id,
  }
}

/**
 * Send email via SendGrid API
 */
async function sendViaSendGrid(params: {
  to: string
  subject: string
  html: string
  text?: string
}): Promise<NotificationResult> {
  const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${NOTIFICATION_CONFIG.emailApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: params.to }] }],
      from: { email: NOTIFICATION_CONFIG.emailFrom },
      subject: params.subject,
      content: [
        ...(params.text ? [{ type: 'text/plain', value: params.text }] : []),
        { type: 'text/html', value: params.html },
      ],
    }),
  })

  if (!response.ok) {
    const errorData = await response.text()
    return {
      channel: 'email',
      success: false,
      error: `SendGrid API error: ${response.status} - ${errorData}`,
    }
  }

  return {
    channel: 'email',
    success: true,
    message_id: response.headers.get('x-message-id') || undefined,
  }
}
