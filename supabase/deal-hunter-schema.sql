-- Deal Hunter Bot Database Schema
-- MLS & Property Radar Scanner Tables
-- Run this SQL in your Supabase SQL Editor

-- Scanner settings per user
CREATE TABLE IF NOT EXISTS public.scanner_settings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,

  -- Target Markets
  target_markets TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  target_zip_codes TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  target_counties TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],

  -- Property Criteria
  property_types TEXT[] NOT NULL DEFAULT ARRAY['single_family', 'multi_family', 'townhouse']::TEXT[],
  min_bedrooms INTEGER DEFAULT 2,
  max_bedrooms INTEGER,
  min_bathrooms DECIMAL(3,1) DEFAULT 1,
  max_bathrooms DECIMAL(3,1),
  min_sqft INTEGER DEFAULT 800,
  max_sqft INTEGER,
  min_lot_sqft INTEGER,
  max_lot_sqft INTEGER,
  min_year_built INTEGER,
  max_year_built INTEGER,

  -- Price Criteria
  min_price DECIMAL(12,2),
  max_price DECIMAL(12,2) DEFAULT 500000,
  max_price_per_sqft DECIMAL(8,2),

  -- Wholesale Criteria
  max_arv_percentage DECIMAL(5,2) DEFAULT 70.00,
  min_equity_percentage DECIMAL(5,2) DEFAULT 30.00,
  min_deal_score INTEGER DEFAULT 60,
  max_repair_estimate DECIMAL(12,2),

  -- MLS Filters
  min_dom INTEGER,
  max_dom INTEGER,
  price_drop_percentage DECIMAL(5,2),
  keywords TEXT[] DEFAULT ARRAY['motivated', 'as-is', 'handyman', 'fixer', 'estate', 'vacant', 'distressed', 'must sell', 'investor', 'wholesale', 'cash only', 'below market', 'needs work', 'tlc', 'foreclosure', 'short sale', 'probate', 'divorce', 'relocating']::TEXT[],

  -- PropertyRadar Filters
  owner_occupied_only BOOLEAN DEFAULT FALSE,
  absentee_owner_only BOOLEAN DEFAULT FALSE,
  out_of_state_owner BOOLEAN DEFAULT FALSE,
  corporate_owned BOOLEAN DEFAULT FALSE,
  min_mortgage_age_years INTEGER,
  tax_delinquent BOOLEAN DEFAULT FALSE,
  pre_foreclosure BOOLEAN DEFAULT FALSE,
  high_equity BOOLEAN DEFAULT TRUE,

  -- Notification Preferences
  notification_email TEXT,
  notification_telegram_chat_id TEXT,
  notification_sms_phone TEXT,
  daily_briefing_time TIME DEFAULT '07:00'::TIME,
  alert_on_high_score BOOLEAN DEFAULT TRUE,
  high_score_threshold INTEGER DEFAULT 80,

  -- Scan Schedule
  scan_interval_hours INTEGER DEFAULT 3,
  scan_enabled BOOLEAN DEFAULT TRUE,
  last_scan_at TIMESTAMP WITH TIME ZONE,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(user_id)
);

-- MLS Listings (raw data from MLS feed)
CREATE TABLE IF NOT EXISTS public.mls_listings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  mls_id TEXT UNIQUE NOT NULL,
  mls_source TEXT NOT NULL DEFAULT 'simplyrets',

  -- Property Details
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip_code TEXT NOT NULL,
  county TEXT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),

  -- Property Characteristics
  property_type TEXT NOT NULL,
  bedrooms INTEGER,
  bathrooms DECIMAL(3,1),
  sqft INTEGER,
  lot_sqft INTEGER,
  year_built INTEGER,
  stories INTEGER,
  garage_spaces INTEGER,

  -- Listing Info
  list_price DECIMAL(12,2) NOT NULL,
  original_list_price DECIMAL(12,2),
  price_per_sqft DECIMAL(8,2),
  listing_status TEXT NOT NULL,
  dom INTEGER DEFAULT 0,
  listing_date DATE,
  listing_description TEXT,
  listing_agent TEXT,
  listing_office TEXT,

  -- Condition Signals
  condition_keywords TEXT[] DEFAULT ARRAY[]::TEXT[],
  has_photos BOOLEAN DEFAULT TRUE,
  photo_count INTEGER DEFAULT 0,
  virtual_tour_url TEXT,

  -- Price History (JSONB array)
  price_history JSONB DEFAULT '[]'::JSONB,

  -- Raw API response
  raw_data JSONB DEFAULT '{}'::JSONB,

  first_seen_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  removed_at TIMESTAMP WITH TIME ZONE
);

-- PropertyRadar Data (off-market / owner data)
CREATE TABLE IF NOT EXISTS public.property_radar_data (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  property_radar_id TEXT UNIQUE,
  mls_listing_id UUID REFERENCES public.mls_listings(id) ON DELETE SET NULL,

  -- Property Address (for cross-referencing)
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip_code TEXT NOT NULL,

  -- Owner Information
  owner_name TEXT,
  owner_type TEXT,
  owner_occupied BOOLEAN,
  absentee_owner BOOLEAN,
  out_of_state_owner BOOLEAN,
  corporate_owned BOOLEAN,
  owner_mailing_address TEXT,
  owner_mailing_city TEXT,
  owner_mailing_state TEXT,
  owner_mailing_zip TEXT,
  years_owned DECIMAL(5,1),

  -- Financial Data
  estimated_value DECIMAL(12,2),
  assessed_value DECIMAL(12,2),
  tax_amount DECIMAL(10,2),
  tax_delinquent BOOLEAN DEFAULT FALSE,
  tax_delinquent_amount DECIMAL(10,2),

  -- Mortgage Data
  mortgage_balance DECIMAL(12,2),
  mortgage_date DATE,
  mortgage_rate DECIMAL(5,3),
  mortgage_type TEXT,
  second_mortgage_balance DECIMAL(12,2),
  estimated_equity DECIMAL(12,2),
  equity_percentage DECIMAL(5,2),
  loan_to_value DECIMAL(5,2),

  -- Distress Indicators
  foreclosure_status TEXT,
  foreclosure_date DATE,
  lis_pendens BOOLEAN DEFAULT FALSE,
  bankruptcy BOOLEAN DEFAULT FALSE,
  probate BOOLEAN DEFAULT FALSE,
  divorce BOOLEAN DEFAULT FALSE,

  -- Property Details (from public records)
  last_sale_date DATE,
  last_sale_price DECIMAL(12,2),

  -- Raw API response
  raw_data JSONB DEFAULT '{}'::JSONB,

  fetched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Deals (analyzed and scored properties)
CREATE TABLE IF NOT EXISTS public.deals (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  mls_listing_id UUID REFERENCES public.mls_listings(id) ON DELETE CASCADE,
  property_radar_id UUID REFERENCES public.property_radar_data(id) ON DELETE SET NULL,

  -- Property Summary
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip_code TEXT NOT NULL,
  property_type TEXT NOT NULL,
  bedrooms INTEGER,
  bathrooms DECIMAL(3,1),
  sqft INTEGER,

  -- Pricing
  list_price DECIMAL(12,2) NOT NULL,
  original_list_price DECIMAL(12,2),
  price_per_sqft DECIMAL(8,2),

  -- Analysis Results
  arv DECIMAL(12,2),
  arv_confidence DECIMAL(5,2),
  comp_count INTEGER DEFAULT 0,
  comps JSONB DEFAULT '[]'::JSONB,

  repair_estimate_low DECIMAL(12,2),
  repair_estimate_high DECIMAL(12,2),
  repair_estimate_mid DECIMAL(12,2),
  repair_breakdown JSONB DEFAULT '{}'::JSONB,

  -- The 70% Rule
  max_offer_70_rule DECIMAL(12,2),
  potential_profit DECIMAL(12,2),
  wholesale_fee_estimate DECIMAL(12,2) DEFAULT 10000,

  -- Equity & Owner Info
  estimated_equity DECIMAL(12,2),
  equity_percentage DECIMAL(5,2),
  owner_type TEXT,
  owner_occupied BOOLEAN,
  distress_signals TEXT[] DEFAULT ARRAY[]::TEXT[],

  -- Deal Score (1-100)
  deal_score INTEGER NOT NULL DEFAULT 0,
  score_breakdown JSONB DEFAULT '{}'::JSONB,

  -- Status
  deal_status TEXT NOT NULL DEFAULT 'new' CHECK (deal_status IN ('new', 'reviewing', 'contacted', 'offer_made', 'under_contract', 'passed', 'closed', 'dead')),
  notes TEXT,
  user_tags TEXT[] DEFAULT ARRAY[]::TEXT[],

  -- Tracking
  first_seen_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_analyzed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status_changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Watch List (properties close to buy criteria or passed on)
CREATE TABLE IF NOT EXISTS public.deal_watchlist (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE NOT NULL,
  mls_listing_id UUID REFERENCES public.mls_listings(id) ON DELETE CASCADE,

  -- Watch Reason
  watch_reason TEXT NOT NULL,
  target_price DECIMAL(12,2),

  -- Price Tracking
  price_at_watch DECIMAL(12,2) NOT NULL,
  current_price DECIMAL(12,2) NOT NULL,
  price_changes JSONB DEFAULT '[]'::JSONB,
  total_price_drop DECIMAL(12,2) DEFAULT 0,
  total_price_drop_pct DECIMAL(5,2) DEFAULT 0,

  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  alert_sent BOOLEAN DEFAULT FALSE,
  last_checked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(user_id, deal_id)
);

-- Scan History (audit log of each scan run)
CREATE TABLE IF NOT EXISTS public.scan_history (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,

  scan_type TEXT NOT NULL CHECK (scan_type IN ('scheduled', 'manual', 'daily_briefing')),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,

  -- Results Summary
  listings_scanned INTEGER DEFAULT 0,
  new_listings_found INTEGER DEFAULT 0,
  deals_created INTEGER DEFAULT 0,
  deals_updated INTEGER DEFAULT 0,
  high_score_deals INTEGER DEFAULT 0,
  watchlist_alerts INTEGER DEFAULT 0,

  -- Errors
  errors JSONB DEFAULT '[]'::JSONB,
  status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed')),

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Daily Briefings (sent deal summaries)
CREATE TABLE IF NOT EXISTS public.deal_briefings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  briefing_date DATE NOT NULL,

  -- Content
  total_deals INTEGER DEFAULT 0,
  top_deals JSONB DEFAULT '[]'::JSONB,
  new_listings INTEGER DEFAULT 0,
  price_drops INTEGER DEFAULT 0,
  watchlist_alerts INTEGER DEFAULT 0,
  summary_text TEXT,

  -- Delivery
  sent_via TEXT[] DEFAULT ARRAY[]::TEXT[],
  sent_at TIMESTAMP WITH TIME ZONE,
  delivery_status JSONB DEFAULT '{}'::JSONB,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(user_id, briefing_date)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_mls_listings_mls_id ON public.mls_listings(mls_id);
CREATE INDEX IF NOT EXISTS idx_mls_listings_zip ON public.mls_listings(zip_code);
CREATE INDEX IF NOT EXISTS idx_mls_listings_city_state ON public.mls_listings(city, state);
CREATE INDEX IF NOT EXISTS idx_mls_listings_status ON public.mls_listings(listing_status);
CREATE INDEX IF NOT EXISTS idx_mls_listings_price ON public.mls_listings(list_price);
CREATE INDEX IF NOT EXISTS idx_mls_listings_dom ON public.mls_listings(dom);

CREATE INDEX IF NOT EXISTS idx_property_radar_address ON public.property_radar_data(address, city, state);
CREATE INDEX IF NOT EXISTS idx_property_radar_zip ON public.property_radar_data(zip_code);
CREATE INDEX IF NOT EXISTS idx_property_radar_equity ON public.property_radar_data(equity_percentage);
CREATE INDEX IF NOT EXISTS idx_property_radar_foreclosure ON public.property_radar_data(foreclosure_status);

CREATE INDEX IF NOT EXISTS idx_deals_user_id ON public.deals(user_id);
CREATE INDEX IF NOT EXISTS idx_deals_score ON public.deals(deal_score DESC);
CREATE INDEX IF NOT EXISTS idx_deals_status ON public.deals(deal_status);
CREATE INDEX IF NOT EXISTS idx_deals_user_score ON public.deals(user_id, deal_score DESC);
CREATE INDEX IF NOT EXISTS idx_deals_zip ON public.deals(zip_code);

CREATE INDEX IF NOT EXISTS idx_watchlist_user_id ON public.deal_watchlist(user_id);
CREATE INDEX IF NOT EXISTS idx_watchlist_active ON public.deal_watchlist(is_active);

CREATE INDEX IF NOT EXISTS idx_scan_history_user_id ON public.scan_history(user_id);
CREATE INDEX IF NOT EXISTS idx_briefings_user_date ON public.deal_briefings(user_id, briefing_date);

-- RLS Policies
ALTER TABLE public.scanner_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mls_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_radar_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deal_watchlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scan_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deal_briefings ENABLE ROW LEVEL SECURITY;

-- MLS listings are shared (read by all authenticated, write by service role)
CREATE POLICY "Authenticated users can view MLS listings" ON public.mls_listings
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Service role can manage MLS listings" ON public.mls_listings
  FOR ALL USING (auth.role() = 'service_role');

-- PropertyRadar data is shared
CREATE POLICY "Authenticated users can view property radar data" ON public.property_radar_data
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Service role can manage property radar data" ON public.property_radar_data
  FOR ALL USING (auth.role() = 'service_role');

-- User-specific tables
CREATE POLICY "Users can manage own scanner settings" ON public.scanner_settings
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own deals" ON public.deals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own deals" ON public.deals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own deals" ON public.deals
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own watchlist" ON public.deal_watchlist
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own scan history" ON public.scan_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own scan history" ON public.scan_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own scan history" ON public.scan_history
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own briefings" ON public.deal_briefings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own briefings" ON public.deal_briefings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Updated_at triggers
CREATE TRIGGER update_scanner_settings_updated_at BEFORE UPDATE ON public.scanner_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mls_listings_updated_at BEFORE UPDATE ON public.mls_listings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_property_radar_updated_at BEFORE UPDATE ON public.property_radar_data
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deals_updated_at BEFORE UPDATE ON public.deals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_watchlist_updated_at BEFORE UPDATE ON public.deal_watchlist
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
