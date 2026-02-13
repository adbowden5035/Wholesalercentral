// API Route: /api/deal-hunter/settings
// CRUD for scanner settings

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// GET: Fetch scanner settings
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

    const { data: settings, error } = await supabase
      .from('scanner_settings')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (error && error.code !== 'PGRST116') {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data: settings || null,
    })
  } catch (error) {
    console.error('Settings GET error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

// POST: Create or update scanner settings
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

    // Validate required fields
    if (!body.target_markets?.length && !body.target_zip_codes?.length && !body.target_counties?.length) {
      return NextResponse.json(
        { error: 'At least one target market, zip code, or county is required' },
        { status: 400 }
      )
    }

    const settingsData = {
      user_id: user.id,

      // Target Markets
      target_markets: body.target_markets || [],
      target_zip_codes: body.target_zip_codes || [],
      target_counties: body.target_counties || [],

      // Property Criteria
      property_types: body.property_types || ['single_family', 'multi_family', 'townhouse'],
      min_bedrooms: body.min_bedrooms ?? 2,
      max_bedrooms: body.max_bedrooms ?? null,
      min_bathrooms: body.min_bathrooms ?? 1,
      max_bathrooms: body.max_bathrooms ?? null,
      min_sqft: body.min_sqft ?? 800,
      max_sqft: body.max_sqft ?? null,
      min_lot_sqft: body.min_lot_sqft ?? null,
      max_lot_sqft: body.max_lot_sqft ?? null,
      min_year_built: body.min_year_built ?? null,
      max_year_built: body.max_year_built ?? null,

      // Price Criteria
      min_price: body.min_price ?? null,
      max_price: body.max_price ?? 500000,
      max_price_per_sqft: body.max_price_per_sqft ?? null,

      // Wholesale Criteria
      max_arv_percentage: body.max_arv_percentage ?? 70,
      min_equity_percentage: body.min_equity_percentage ?? 30,
      min_deal_score: body.min_deal_score ?? 60,
      max_repair_estimate: body.max_repair_estimate ?? null,

      // MLS Filters
      min_dom: body.min_dom ?? null,
      max_dom: body.max_dom ?? null,
      price_drop_percentage: body.price_drop_percentage ?? null,
      keywords: body.keywords || [
        'motivated', 'as-is', 'handyman', 'fixer', 'estate', 'vacant',
        'distressed', 'must sell', 'investor', 'wholesale', 'cash only',
      ],

      // PropertyRadar Filters
      owner_occupied_only: body.owner_occupied_only ?? false,
      absentee_owner_only: body.absentee_owner_only ?? false,
      out_of_state_owner: body.out_of_state_owner ?? false,
      corporate_owned: body.corporate_owned ?? false,
      min_mortgage_age_years: body.min_mortgage_age_years ?? null,
      tax_delinquent: body.tax_delinquent ?? false,
      pre_foreclosure: body.pre_foreclosure ?? false,
      high_equity: body.high_equity ?? true,

      // Notifications
      notification_email: body.notification_email ?? null,
      notification_telegram_chat_id: body.notification_telegram_chat_id ?? null,
      notification_sms_phone: body.notification_sms_phone ?? null,
      daily_briefing_time: body.daily_briefing_time ?? '07:00',
      alert_on_high_score: body.alert_on_high_score ?? true,
      high_score_threshold: body.high_score_threshold ?? 80,

      // Scan Schedule
      scan_interval_hours: body.scan_interval_hours ?? 3,
      scan_enabled: body.scan_enabled ?? true,
    }

    const { data, error } = await supabase
      .from('scanner_settings')
      .upsert(settingsData, { onConflict: 'user_id' })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Settings POST error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to save settings' },
      { status: 500 }
    )
  }
}
