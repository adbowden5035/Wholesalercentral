// API Route: GET /api/deal-hunter/deals
// Fetch deals list with filters

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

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

    // Parse query params
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const minScore = searchParams.get('minScore')
    const maxScore = searchParams.get('maxScore')
    const sortBy = searchParams.get('sortBy') || 'deal_score'
    const sortDir = searchParams.get('sortDir') || 'desc'
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')
    const zipCode = searchParams.get('zipCode')
    const city = searchParams.get('city')

    let query = supabase
      .from('deals')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)

    // Apply filters
    if (status) {
      query = query.eq('deal_status', status)
    }
    if (minScore) {
      query = query.gte('deal_score', parseInt(minScore))
    }
    if (maxScore) {
      query = query.lte('deal_score', parseInt(maxScore))
    }
    if (zipCode) {
      query = query.eq('zip_code', zipCode)
    }
    if (city) {
      query = query.ilike('city', `%${city}%`)
    }

    // Sort
    const ascending = sortDir === 'asc'
    query = query.order(sortBy, { ascending })

    // Pagination
    query = query.range(offset, offset + limit - 1)

    const { data, count, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data: data || [],
      pagination: {
        total: count || 0,
        limit,
        offset,
        has_more: (count || 0) > offset + limit,
      },
    })
  } catch (error) {
    console.error('Deals API error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch deals' },
      { status: 500 }
    )
  }
}

// PATCH: Update deal status
export async function PATCH(request: NextRequest) {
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
    const { dealId, status: newStatus, notes, tags } = body

    if (!dealId) {
      return NextResponse.json({ error: 'dealId is required' }, { status: 400 })
    }

    const updateData: Record<string, unknown> = {
      status_changed_at: new Date().toISOString(),
    }

    if (newStatus) updateData.deal_status = newStatus
    if (notes !== undefined) updateData.notes = notes
    if (tags !== undefined) updateData.user_tags = tags

    const { data, error } = await supabase
      .from('deals')
      .update(updateData)
      .eq('id', dealId)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Auto-watch if deal is passed
    if (newStatus === 'passed') {
      const { autoWatchPassedDeal } = await import('@/lib/deal-hunter/scanner/price-tracker')
      await autoWatchPassedDeal({ userId: user.id, dealId })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Deals PATCH error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update deal' },
      { status: 500 }
    )
  }
}
