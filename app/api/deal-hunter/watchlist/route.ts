// API Route: /api/deal-hunter/watchlist
// Manage the watch list

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { addToWatchlist, removeFromWatchlist, getWatchlist } from '@/lib/deal-hunter/scanner/price-tracker'

// GET: Fetch watchlist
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

    const searchParams = request.nextUrl.searchParams
    const activeOnly = searchParams.get('activeOnly') !== 'false'
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    const result = await getWatchlist({
      userId: user.id,
      activeOnly,
      limit,
      offset,
    })

    return NextResponse.json({
      success: true,
      data: result.items,
      pagination: {
        total: result.total,
        limit,
        offset,
        has_more: result.total > offset + limit,
      },
    })
  } catch (error) {
    console.error('Watchlist GET error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch watchlist' },
      { status: 500 }
    )
  }
}

// POST: Add to watchlist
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

    const body = await request.json()
    const { dealId, watchReason, targetPrice } = body

    if (!dealId || !watchReason) {
      return NextResponse.json(
        { error: 'dealId and watchReason are required' },
        { status: 400 }
      )
    }

    const item = await addToWatchlist({
      userId: user.id,
      dealId,
      watchReason,
      targetPrice,
    })

    if (!item) {
      return NextResponse.json(
        { error: 'Failed to add to watchlist. Deal not found.' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: item })
  } catch (error) {
    console.error('Watchlist POST error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to add to watchlist' },
      { status: 500 }
    )
  }
}

// DELETE: Remove from watchlist
export async function DELETE(request: NextRequest) {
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

    const body = await request.json()
    const { watchlistId } = body

    if (!watchlistId) {
      return NextResponse.json(
        { error: 'watchlistId is required' },
        { status: 400 }
      )
    }

    const success = await removeFromWatchlist({
      userId: user.id,
      watchlistId,
    })

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to remove from watchlist' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Watchlist DELETE error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to remove from watchlist' },
      { status: 500 }
    )
  }
}
