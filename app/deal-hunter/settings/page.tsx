'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createBrowserClient } from '@supabase/ssr'

export default function ScannerSettingsPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Form state
  const [form, setForm] = useState({
    // Target Markets
    target_markets: '',
    target_zip_codes: '',
    target_counties: '',

    // Property Criteria
    property_types: ['single_family', 'multi_family', 'townhouse'],
    min_bedrooms: 2,
    max_bedrooms: '',
    min_bathrooms: 1,
    max_bathrooms: '',
    min_sqft: 800,
    max_sqft: '',
    min_year_built: '',
    max_year_built: '',

    // Price
    min_price: '',
    max_price: 500000,
    max_price_per_sqft: '',

    // Wholesale
    max_arv_percentage: 70,
    min_equity_percentage: 30,
    min_deal_score: 60,

    // MLS Filters
    min_dom: '',
    max_dom: '',
    price_drop_percentage: '',
    keywords: 'motivated, as-is, handyman, fixer, estate, vacant, distressed, must sell, investor, wholesale, cash only',

    // PropertyRadar
    absentee_owner_only: false,
    out_of_state_owner: false,
    corporate_owned: false,
    tax_delinquent: false,
    pre_foreclosure: false,
    high_equity: true,

    // Notifications
    notification_email: '',
    notification_telegram_chat_id: '',
    notification_sms_phone: '',
    daily_briefing_time: '07:00',
    alert_on_high_score: true,
    high_score_threshold: 80,

    // Schedule
    scan_interval_hours: 3,
    scan_enabled: true,
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const response = await fetch('/api/deal-hunter/settings', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      })

      const data = await response.json()
      if (data.success && data.data) {
        const s = data.data
        setForm({
          target_markets: (s.target_markets || []).join(', '),
          target_zip_codes: (s.target_zip_codes || []).join(', '),
          target_counties: (s.target_counties || []).join(', '),
          property_types: s.property_types || ['single_family'],
          min_bedrooms: s.min_bedrooms ?? 2,
          max_bedrooms: s.max_bedrooms ?? '',
          min_bathrooms: s.min_bathrooms ?? 1,
          max_bathrooms: s.max_bathrooms ?? '',
          min_sqft: s.min_sqft ?? 800,
          max_sqft: s.max_sqft ?? '',
          min_year_built: s.min_year_built ?? '',
          max_year_built: s.max_year_built ?? '',
          min_price: s.min_price ?? '',
          max_price: s.max_price ?? 500000,
          max_price_per_sqft: s.max_price_per_sqft ?? '',
          max_arv_percentage: s.max_arv_percentage ?? 70,
          min_equity_percentage: s.min_equity_percentage ?? 30,
          min_deal_score: s.min_deal_score ?? 60,
          min_dom: s.min_dom ?? '',
          max_dom: s.max_dom ?? '',
          price_drop_percentage: s.price_drop_percentage ?? '',
          keywords: (s.keywords || []).join(', '),
          absentee_owner_only: s.absentee_owner_only ?? false,
          out_of_state_owner: s.out_of_state_owner ?? false,
          corporate_owned: s.corporate_owned ?? false,
          tax_delinquent: s.tax_delinquent ?? false,
          pre_foreclosure: s.pre_foreclosure ?? false,
          high_equity: s.high_equity ?? true,
          notification_email: s.notification_email ?? '',
          notification_telegram_chat_id: s.notification_telegram_chat_id ?? '',
          notification_sms_phone: s.notification_sms_phone ?? '',
          daily_briefing_time: s.daily_briefing_time ?? '07:00',
          alert_on_high_score: s.alert_on_high_score ?? true,
          high_score_threshold: s.high_score_threshold ?? 80,
          scan_interval_hours: s.scan_interval_hours ?? 3,
          scan_enabled: s.scan_enabled ?? true,
        })
      }
    } catch (error) {
      console.error('Failed to load settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const payload = {
        target_markets: form.target_markets.split(',').map(s => s.trim()).filter(Boolean),
        target_zip_codes: form.target_zip_codes.split(',').map(s => s.trim()).filter(Boolean),
        target_counties: form.target_counties.split(',').map(s => s.trim()).filter(Boolean),
        property_types: form.property_types,
        min_bedrooms: form.min_bedrooms || null,
        max_bedrooms: form.max_bedrooms || null,
        min_bathrooms: form.min_bathrooms || null,
        max_bathrooms: form.max_bathrooms || null,
        min_sqft: form.min_sqft || null,
        max_sqft: form.max_sqft || null,
        min_year_built: form.min_year_built || null,
        max_year_built: form.max_year_built || null,
        min_price: form.min_price || null,
        max_price: form.max_price || null,
        max_price_per_sqft: form.max_price_per_sqft || null,
        max_arv_percentage: form.max_arv_percentage,
        min_equity_percentage: form.min_equity_percentage,
        min_deal_score: form.min_deal_score,
        min_dom: form.min_dom || null,
        max_dom: form.max_dom || null,
        price_drop_percentage: form.price_drop_percentage || null,
        keywords: form.keywords.split(',').map(s => s.trim()).filter(Boolean),
        absentee_owner_only: form.absentee_owner_only,
        out_of_state_owner: form.out_of_state_owner,
        corporate_owned: form.corporate_owned,
        tax_delinquent: form.tax_delinquent,
        pre_foreclosure: form.pre_foreclosure,
        high_equity: form.high_equity,
        notification_email: form.notification_email || null,
        notification_telegram_chat_id: form.notification_telegram_chat_id || null,
        notification_sms_phone: form.notification_sms_phone || null,
        daily_briefing_time: form.daily_briefing_time,
        alert_on_high_score: form.alert_on_high_score,
        high_score_threshold: form.high_score_threshold,
        scan_interval_hours: form.scan_interval_hours,
        scan_enabled: form.scan_enabled,
      }

      const response = await fetch('/api/deal-hunter/settings', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      if (data.success) {
        setMessage({ type: 'success', text: 'Settings saved successfully!' })
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to save settings' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save settings' })
    } finally {
      setSaving(false)
    }
  }

  const updateField = (field: string, value: unknown) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const togglePropertyType = (type: string) => {
    setForm(prev => ({
      ...prev,
      property_types: prev.property_types.includes(type)
        ? prev.property_types.filter(t => t !== type)
        : [...prev.property_types, type],
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    )
  }

  const propertyTypeOptions = [
    { value: 'single_family', label: 'Single Family' },
    { value: 'multi_family', label: 'Multi-Family' },
    { value: 'townhouse', label: 'Townhouse' },
    { value: 'condo', label: 'Condo' },
    { value: 'mobile', label: 'Mobile/Manufactured' },
    { value: 'land', label: 'Land' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link href="/deal-hunter" className="text-gray-400 hover:text-gray-600">&larr;</Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Scanner Settings</h1>
              <p className="text-sm text-gray-500">Configure your deal hunting criteria</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Target Markets */}
          <Section title="Target Markets" description="Define where to search for deals">
            <Field label="Cities (comma-separated)">
              <input type="text" value={form.target_markets} onChange={e => updateField('target_markets', e.target.value)} placeholder="e.g., Phoenix, Mesa, Scottsdale" className="input-field" />
            </Field>
            <Field label="ZIP Codes (comma-separated)">
              <input type="text" value={form.target_zip_codes} onChange={e => updateField('target_zip_codes', e.target.value)} placeholder="e.g., 85001, 85002, 85003" className="input-field" />
            </Field>
            <Field label="Counties (comma-separated)">
              <input type="text" value={form.target_counties} onChange={e => updateField('target_counties', e.target.value)} placeholder="e.g., Maricopa, Pima" className="input-field" />
            </Field>
          </Section>

          {/* Property Criteria */}
          <Section title="Property Criteria" description="What types of properties to target">
            <Field label="Property Types">
              <div className="flex flex-wrap gap-2">
                {propertyTypeOptions.map(opt => (
                  <button key={opt.value} type="button" onClick={() => togglePropertyType(opt.value)}
                    className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                      form.property_types.includes(opt.value)
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-gray-600 border-gray-300 hover:border-indigo-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Min Bedrooms"><input type="number" value={form.min_bedrooms} onChange={e => updateField('min_bedrooms', e.target.value)} className="input-field" /></Field>
              <Field label="Max Bedrooms"><input type="number" value={form.max_bedrooms} onChange={e => updateField('max_bedrooms', e.target.value)} className="input-field" placeholder="Any" /></Field>
              <Field label="Min Bathrooms"><input type="number" step="0.5" value={form.min_bathrooms} onChange={e => updateField('min_bathrooms', e.target.value)} className="input-field" /></Field>
              <Field label="Max Bathrooms"><input type="number" step="0.5" value={form.max_bathrooms} onChange={e => updateField('max_bathrooms', e.target.value)} className="input-field" placeholder="Any" /></Field>
              <Field label="Min Sqft"><input type="number" value={form.min_sqft} onChange={e => updateField('min_sqft', e.target.value)} className="input-field" /></Field>
              <Field label="Max Sqft"><input type="number" value={form.max_sqft} onChange={e => updateField('max_sqft', e.target.value)} className="input-field" placeholder="Any" /></Field>
              <Field label="Min Year Built"><input type="number" value={form.min_year_built} onChange={e => updateField('min_year_built', e.target.value)} className="input-field" placeholder="Any" /></Field>
              <Field label="Max Year Built"><input type="number" value={form.max_year_built} onChange={e => updateField('max_year_built', e.target.value)} className="input-field" placeholder="Any" /></Field>
            </div>
          </Section>

          {/* Price & Wholesale */}
          <Section title="Price & Wholesale Criteria" description="Set your investment parameters">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Min Price ($)"><input type="number" value={form.min_price} onChange={e => updateField('min_price', e.target.value)} className="input-field" placeholder="Any" /></Field>
              <Field label="Max Price ($)"><input type="number" value={form.max_price} onChange={e => updateField('max_price', e.target.value)} className="input-field" /></Field>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Field label="Max ARV %"><input type="number" value={form.max_arv_percentage} onChange={e => updateField('max_arv_percentage', Number(e.target.value))} className="input-field" /></Field>
              <Field label="Min Equity %"><input type="number" value={form.min_equity_percentage} onChange={e => updateField('min_equity_percentage', Number(e.target.value))} className="input-field" /></Field>
              <Field label="Min Deal Score"><input type="number" value={form.min_deal_score} onChange={e => updateField('min_deal_score', Number(e.target.value))} className="input-field" /></Field>
            </div>
          </Section>

          {/* MLS Filters */}
          <Section title="MLS Filters" description="Fine-tune MLS listing filters">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Min Days on Market"><input type="number" value={form.min_dom} onChange={e => updateField('min_dom', e.target.value)} className="input-field" placeholder="Any" /></Field>
              <Field label="Max Days on Market"><input type="number" value={form.max_dom} onChange={e => updateField('max_dom', e.target.value)} className="input-field" placeholder="Any" /></Field>
            </div>
            <Field label="Motivation Keywords (comma-separated)">
              <textarea value={form.keywords} onChange={e => updateField('keywords', e.target.value)} rows={3} className="input-field" />
            </Field>
          </Section>

          {/* PropertyRadar Filters */}
          <Section title="PropertyRadar Filters" description="Off-market and owner data filters">
            <div className="space-y-3">
              <Toggle label="Absentee Owner Only" checked={form.absentee_owner_only} onChange={v => updateField('absentee_owner_only', v)} />
              <Toggle label="Out-of-State Owner" checked={form.out_of_state_owner} onChange={v => updateField('out_of_state_owner', v)} />
              <Toggle label="Corporate Owned" checked={form.corporate_owned} onChange={v => updateField('corporate_owned', v)} />
              <Toggle label="Tax Delinquent" checked={form.tax_delinquent} onChange={v => updateField('tax_delinquent', v)} />
              <Toggle label="Pre-Foreclosure" checked={form.pre_foreclosure} onChange={v => updateField('pre_foreclosure', v)} />
              <Toggle label="High Equity" checked={form.high_equity} onChange={v => updateField('high_equity', v)} />
            </div>
          </Section>

          {/* Notifications */}
          <Section title="Notifications" description="How and when to receive deal alerts">
            <Field label="Email Address">
              <input type="email" value={form.notification_email} onChange={e => updateField('notification_email', e.target.value)} className="input-field" placeholder="deals@example.com" />
            </Field>
            <Field label="Telegram Chat ID">
              <input type="text" value={form.notification_telegram_chat_id} onChange={e => updateField('notification_telegram_chat_id', e.target.value)} className="input-field" placeholder="Optional" />
            </Field>
            <Field label="SMS Phone Number">
              <input type="tel" value={form.notification_sms_phone} onChange={e => updateField('notification_sms_phone', e.target.value)} className="input-field" placeholder="+1234567890" />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Daily Briefing Time">
                <input type="time" value={form.daily_briefing_time} onChange={e => updateField('daily_briefing_time', e.target.value)} className="input-field" />
              </Field>
              <Field label="High Score Alert Threshold">
                <input type="number" value={form.high_score_threshold} onChange={e => updateField('high_score_threshold', Number(e.target.value))} className="input-field" />
              </Field>
            </div>
            <Toggle label="Alert on High-Score Deals" checked={form.alert_on_high_score} onChange={v => updateField('alert_on_high_score', v)} />
          </Section>

          {/* Schedule */}
          <Section title="Scan Schedule" description="How often to scan for new deals">
            <Field label="Scan Interval (hours)">
              <select value={form.scan_interval_hours} onChange={e => updateField('scan_interval_hours', Number(e.target.value))} className="input-field">
                <option value={1}>Every 1 hour</option>
                <option value={2}>Every 2 hours</option>
                <option value={3}>Every 3 hours</option>
                <option value={4}>Every 4 hours</option>
                <option value={6}>Every 6 hours</option>
                <option value={8}>Every 8 hours</option>
                <option value={12}>Every 12 hours</option>
              </select>
            </Field>
            <Toggle label="Scanner Enabled" checked={form.scan_enabled} onChange={v => updateField('scan_enabled', v)} />
          </Section>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Link href="/deal-hunter" className="px-6 py-2.5 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
              Cancel
            </Link>
            <button type="submit" disabled={saving} className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </main>

      <style jsx>{`
        .input-field {
          display: block;
          width: 100%;
          rounded: 0.375rem;
          border: 1px solid #d1d5db;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          line-height: 1.25rem;
          color: #111827;
          background-color: white;
          border-radius: 0.375rem;
        }
        .input-field:focus {
          outline: none;
          border-color: #6366f1;
          box-shadow: 0 0 0 1px #6366f1;
        }
      `}</style>
    </div>
  )
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-1">{title}</h2>
      <p className="text-sm text-gray-500 mb-4">{description}</p>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between cursor-pointer">
      <span className="text-sm text-gray-700">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          checked ? 'bg-indigo-600' : 'bg-gray-200'
        }`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`} />
      </button>
    </label>
  )
}
