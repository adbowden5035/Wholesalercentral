// Core Types for Cosmic Growth Platform

export interface User {
  id: string
  email: string
  full_name?: string
  birth_date?: string
  birth_time?: string
  birth_place?: string
  created_at: string
  updated_at: string
}

export interface SoulBlueprint {
  id: string
  user_id: string
  birth_date: string
  birth_time: string
  birth_place: string
  latitude: number
  longitude: number
  timezone: string

  // Astrology Data
  sun_sign: string
  moon_sign: string
  rising_sign: string
  astrology_data: any

  // Human Design Data
  human_design_type: string
  human_design_strategy: string
  human_design_authority: string
  human_design_profile: string
  human_design_data: any

  // Gene Keys Data
  gene_keys_life_purpose: string
  gene_keys_evolution: string
  gene_keys_radiance: string
  gene_keys_data: any

  // Generated Content
  sacred_manifesto: string
  pillars_of_power: string[]
  growth_practices: string[]
  affirmations: string[]

  created_at: string
  updated_at: string
}

export interface DailyInsight {
  id: string
  user_id: string
  date: string
  theme: string
  guidance: string
  energy_focus: string
  affirmations: string[]
  challenges: string[]
  opportunities: string[]
  created_at: string
}

export interface JournalEntry {
  id: string
  user_id: string
  entry_date: string
  entry_type: 'dream' | 'consciousness' | 'general'

  // Content
  title?: string
  content: string

  // Metrics
  mood_score?: number
  consciousness_level?: number
  lucidity_level?: number
  sleep_quality?: number

  // Framework Alignment
  hold_the_gold?: boolean
  trust_your_process?: boolean
  do_the_work?: boolean
  greatness_checkin?: boolean

  // AI Generated
  ai_insights?: string
  integration_opportunities?: string[]

  created_at: string
  updated_at: string
}

export interface ChatMessage {
  id: string
  user_id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  created_at: string
}

export interface Order {
  id: string
  user_id: string
  product_type: 'blueprint' | 'premium_monthly' | 'premium_annual'
  amount: number
  currency: string
  status: 'pending' | 'completed' | 'failed' | 'refunded'
  stripe_payment_intent_id?: string
  promo_code?: string
  discount_amount?: number
  created_at: string
  updated_at: string
}

export interface PromoCode {
  id: string
  code: string
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  max_uses?: number
  uses_count: number
  valid_from: string
  valid_until?: string
  active: boolean
  created_at: string
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Form Types
export interface BlueprintFormData {
  birth_date: string
  birth_time: string
  birth_place: string
}

export interface SignupFormData {
  email: string
  password: string
  full_name?: string
}

export interface LoginFormData {
  email: string
  password: string
}
