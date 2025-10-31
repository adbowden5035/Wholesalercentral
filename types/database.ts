// Auto-generated database types for Supabase
// This will be populated after we create the database schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          birth_date: string | null
          birth_time: string | null
          birth_place: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          birth_date?: string | null
          birth_time?: string | null
          birth_place?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          birth_date?: string | null
          birth_time?: string | null
          birth_place?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      soul_blueprints: {
        Row: {
          id: string
          user_id: string
          birth_date: string
          birth_time: string
          birth_place: string
          latitude: number
          longitude: number
          timezone: string
          sun_sign: string
          moon_sign: string
          rising_sign: string
          astrology_data: Json
          human_design_type: string
          human_design_strategy: string
          human_design_authority: string
          human_design_profile: string
          human_design_data: Json
          gene_keys_life_purpose: string
          gene_keys_evolution: string
          gene_keys_radiance: string
          gene_keys_data: Json
          sacred_manifesto: string
          pillars_of_power: string[]
          growth_practices: string[]
          affirmations: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          birth_date: string
          birth_time: string
          birth_place: string
          latitude: number
          longitude: number
          timezone: string
          sun_sign: string
          moon_sign: string
          rising_sign: string
          astrology_data: Json
          human_design_type: string
          human_design_strategy: string
          human_design_authority: string
          human_design_profile: string
          human_design_data: Json
          gene_keys_life_purpose: string
          gene_keys_evolution: string
          gene_keys_radiance: string
          gene_keys_data: Json
          sacred_manifesto: string
          pillars_of_power: string[]
          growth_practices: string[]
          affirmations: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          birth_date?: string
          birth_time?: string
          birth_place?: string
          latitude?: number
          longitude?: number
          timezone?: string
          sun_sign?: string
          moon_sign?: string
          rising_sign?: string
          astrology_data?: Json
          human_design_type?: string
          human_design_strategy?: string
          human_design_authority?: string
          human_design_profile?: string
          human_design_data?: Json
          gene_keys_life_purpose?: string
          gene_keys_evolution?: string
          gene_keys_radiance?: string
          gene_keys_data?: Json
          sacred_manifesto?: string
          pillars_of_power?: string[]
          growth_practices?: string[]
          affirmations?: string[]
          created_at?: string
          updated_at?: string
        }
      }
      daily_insights: {
        Row: {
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
        Insert: {
          id?: string
          user_id: string
          date: string
          theme: string
          guidance: string
          energy_focus: string
          affirmations: string[]
          challenges: string[]
          opportunities: string[]
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          theme?: string
          guidance?: string
          energy_focus?: string
          affirmations?: string[]
          challenges?: string[]
          opportunities?: string[]
          created_at?: string
        }
      }
      journal_entries: {
        Row: {
          id: string
          user_id: string
          entry_date: string
          entry_type: 'dream' | 'consciousness' | 'general'
          title: string | null
          content: string
          mood_score: number | null
          consciousness_level: number | null
          lucidity_level: number | null
          sleep_quality: number | null
          hold_the_gold: boolean | null
          trust_your_process: boolean | null
          do_the_work: boolean | null
          greatness_checkin: boolean | null
          ai_insights: string | null
          integration_opportunities: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          entry_date: string
          entry_type: 'dream' | 'consciousness' | 'general'
          title?: string | null
          content: string
          mood_score?: number | null
          consciousness_level?: number | null
          lucidity_level?: number | null
          sleep_quality?: number | null
          hold_the_gold?: boolean | null
          trust_your_process?: boolean | null
          do_the_work?: boolean | null
          greatness_checkin?: boolean | null
          ai_insights?: string | null
          integration_opportunities?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          entry_date?: string
          entry_type?: 'dream' | 'consciousness' | 'general'
          title?: string | null
          content?: string
          mood_score?: number | null
          consciousness_level?: number | null
          lucidity_level?: number | null
          sleep_quality?: number | null
          hold_the_gold?: boolean | null
          trust_your_process?: boolean | null
          do_the_work?: boolean | null
          greatness_checkin?: boolean | null
          ai_insights?: string | null
          integration_opportunities?: string[] | null
          created_at?: string
          updated_at?: string
        }
      }
      chat_messages: {
        Row: {
          id: string
          user_id: string
          role: 'user' | 'assistant' | 'system'
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role: 'user' | 'assistant' | 'system'
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          role?: 'user' | 'assistant' | 'system'
          content?: string
          created_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string
          product_type: 'blueprint' | 'premium_monthly' | 'premium_annual'
          amount: number
          currency: string
          status: 'pending' | 'completed' | 'failed' | 'refunded'
          stripe_payment_intent_id: string | null
          promo_code: string | null
          discount_amount: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          product_type: 'blueprint' | 'premium_monthly' | 'premium_annual'
          amount: number
          currency: string
          status: 'pending' | 'completed' | 'failed' | 'refunded'
          stripe_payment_intent_id?: string | null
          promo_code?: string | null
          discount_amount?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          product_type?: 'blueprint' | 'premium_monthly' | 'premium_annual'
          amount?: number
          currency?: string
          status?: 'pending' | 'completed' | 'failed' | 'refunded'
          stripe_payment_intent_id?: string | null
          promo_code?: string | null
          discount_amount?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      promo_codes: {
        Row: {
          id: string
          code: string
          discount_type: 'percentage' | 'fixed'
          discount_value: number
          max_uses: number | null
          uses_count: number
          valid_from: string
          valid_until: string | null
          active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          code: string
          discount_type: 'percentage' | 'fixed'
          discount_value: number
          max_uses?: number | null
          uses_count?: number
          valid_from: string
          valid_until?: string | null
          active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          code?: string
          discount_type?: 'percentage' | 'fixed'
          discount_value?: number
          max_uses?: number | null
          uses_count?: number
          valid_from?: string
          valid_until?: string | null
          active?: boolean
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
