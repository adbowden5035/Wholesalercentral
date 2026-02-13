// API Route: POST /api/deal-hunter/briefing
// Generate and send daily briefing

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { sendDailyBriefing } from '@/lib/deal-hunter/notifications/dispatcher'
import { generateDailyBriefing } from '@/lib/deal-hunter/notifications/briefing-generator'
import type { ScannerSettings } from '@/types/deal-hunter'

// POST: Generate and send daily briefing
export async function POST(request: NextRequest) {
  try {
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
    const { data: settings } = await supabase
      .from('scanner_settings')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (!settings) {
      return NextResponse.json(
        { error: 'Scanner not configured' },
        { status: 400 }
      )
    }

    const body = await request.json().catch(() => ({}))
    const sendNotifications = body.send !== false

    if (sendNotifications) {
      // Generate and send via all configured channels
      const results = await sendDailyBriefing(user.id, settings as ScannerSettings)

      return NextResponse.json({
        success: true,
        data: {
          sent: true,
          channels: results.map(r => ({
            channel: r.channel,
            success: r.success,
            error: r.error,
          })),
        },
      })
    } else {
      // Just generate the briefing without sending
      const briefing = await generateDailyBriefing(user.id)

      return NextResponse.json({
        success: true,
        data: {
          sent: false,
          briefing,
        },
      })
    }
  } catch (error) {
    console.error('Briefing API error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate briefing' },
      { status: 500 }
    )
  }
}

// GET: Get today's briefing or recent briefings
export async function GET(request: NextRequest) {
  try {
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

    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '7')

    const { data: briefings, error } = await supabase
      .from('deal_briefings')
      .select('*')
      .eq('user_id', user.id)
      .order('briefing_date', { ascending: false })
      .limit(limit)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data: briefings || [],
    })
  } catch (error) {
    console.error('Briefing GET error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch briefings' },
      { status: 500 }
    )
  }
}
