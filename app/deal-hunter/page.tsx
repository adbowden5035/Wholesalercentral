'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { createBrowserClient } from '@supabase/ssr'
import type { Deal, ScanHistory, ScannerSettings } from '@/types/deal-hunter'

function formatCurrency(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-red-500 bg-red-50'
  if (score >= 65) return 'text-orange-500 bg-orange-50'
  if (score >= 50) return 'text-yellow-600 bg-yellow-50'
  return 'text-gray-500 bg-gray-50'
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    new: 'bg-blue-100 text-blue-800',
    reviewing: 'bg-purple-100 text-purple-800',
    contacted: 'bg-indigo-100 text-indigo-800',
    offer_made: 'bg-yellow-100 text-yellow-800',
    under_contract: 'bg-green-100 text-green-800',
    passed: 'bg-gray-100 text-gray-800',
    closed: 'bg-emerald-100 text-emerald-800',
    dead: 'bg-red-100 text-red-800',
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

export default function DealHunterDashboard() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [settings, setSettings] = useState<ScannerSettings | null>(null)
  const [recentScans, setRecentScans] = useState<ScanHistory[]>([])
  const [isScanning, setIsScanning] = useState(false)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalDeals: 0,
    hotDeals: 0,
    newToday: 0,
    watchlistCount: 0,
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const headers = { Authorization: `Bearer ${session.access_token}` }

      // Fetch in parallel
      const [dealsRes, settingsRes] = await Promise.all([
        fetch('/api/deal-hunter/deals?limit=10&minScore=50&sortBy=deal_score&sortDir=desc', { headers }),
        fetch('/api/deal-hunter/settings', { headers }),
      ])

      const dealsData = await dealsRes.json()
      const settingsData = await settingsRes.json()

      if (dealsData.success) {
        setDeals(dealsData.data)
        setStats(prev => ({ ...prev, totalDeals: dealsData.pagination?.total || 0 }))
      }

      if (settingsData.success && settingsData.data) {
        setSettings(settingsData.data)
      }

      // Fetch stats
      const userId = session.user.id

      const { count: hotCount } = await supabase
        .from('deals')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('deal_score', 80)

      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      const { count: newCount } = await supabase
        .from('deals')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('first_seen_at', yesterday)

      const { count: watchCount } = await supabase
        .from('deal_watchlist')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('is_active', true)

      const { data: scans } = await supabase
        .from('scan_history')
        .select('*')
        .eq('user_id', userId)
        .order('started_at', { ascending: false })
        .limit(5)

      setStats(prev => ({
        ...prev,
        hotDeals: hotCount || 0,
        newToday: newCount || 0,
        watchlistCount: watchCount || 0,
      }))

      setRecentScans((scans || []) as unknown as ScanHistory[])
    } catch (error) {
      console.error('Failed to load dashboard:', error)
    } finally {
      setLoading(false)
    }
  }, [supabase])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const triggerScan = async () => {
    setIsScanning(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const response = await fetch('/api/deal-hunter/scan', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ scanType: 'manual' }),
      })

      const data = await response.json()
      if (data.success) {
        await loadDashboard()
      } else {
        alert(data.error || 'Scan failed')
      }
    } catch (error) {
      console.error('Scan failed:', error)
      alert('Scan failed. Check console for details.')
    } finally {
      setIsScanning(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto" />
          <p className="mt-4 text-gray-500">Loading Deal Hunter...</p>
        </div>
      </div>
    )
  }

  if (!settings) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="text-6xl mb-4">🎯</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Set Up Deal Hunter</h1>
          <p className="text-gray-600 mb-6">
            Configure your target markets, property criteria, and notification preferences to start finding wholesale deals.
          </p>
          <Link
            href="/deal-hunter/settings"
            className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            Configure Scanner Settings
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Deal Hunter</h1>
              <p className="text-sm text-gray-500">
                MLS &amp; PropertyRadar Scanner
                {settings.last_scan_at && (
                  <span> &middot; Last scan: {new Date(settings.last_scan_at).toLocaleString()}</span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/deal-hunter/settings"
                className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm"
              >
                Settings
              </Link>
              <button
                onClick={triggerScan}
                disabled={isScanning}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm disabled:opacity-50"
              >
                {isScanning ? 'Scanning...' : 'Run Scan Now'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Deals" value={stats.totalDeals} icon="📊" href="/deal-hunter/deals" />
          <StatCard title="Hot Deals (80+)" value={stats.hotDeals} icon="🔥" color="text-red-600" href="/deal-hunter/deals?minScore=80" />
          <StatCard title="New Today" value={stats.newToday} icon="🆕" color="text-blue-600" />
          <StatCard title="Watch List" value={stats.watchlistCount} icon="👁️" href="/deal-hunter/watchlist" />
        </div>

        {/* Top Deals */}
        <div className="bg-white rounded-xl shadow-sm border mb-8">
          <div className="px-6 py-4 border-b flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Top Scoring Deals</h2>
            <Link href="/deal-hunter/deals" className="text-sm text-indigo-600 hover:text-indigo-700">
              View all deals &rarr;
            </Link>
          </div>
          <div className="divide-y">
            {deals.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No deals found yet. Run a scan to discover deals.
              </div>
            ) : (
              deals.map(deal => (
                <div key={deal.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${getScoreColor(deal.deal_score)}`}>
                          {deal.deal_score}
                        </span>
                        <h3 className="font-medium text-gray-900">{deal.address}</h3>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(deal.deal_status)}`}>
                          {deal.deal_status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-4 text-sm text-gray-500">
                        <span>{deal.city}, {deal.state} {deal.zip_code}</span>
                        <span>{deal.property_type}</span>
                        {deal.bedrooms && <span>{deal.bedrooms}bd/{deal.bathrooms}ba</span>}
                        {deal.sqft && <span>{deal.sqft.toLocaleString()} sqft</span>}
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <div className="font-semibold text-gray-900">{formatCurrency(deal.list_price)}</div>
                      {deal.arv && (
                        <div className="text-sm text-gray-500">
                          ARV: {formatCurrency(deal.arv)}
                        </div>
                      )}
                      {deal.potential_profit && deal.potential_profit > 0 && (
                        <div className="text-sm text-green-600 font-medium">
                          +{formatCurrency(deal.potential_profit)}
                        </div>
                      )}
                    </div>
                  </div>
                  {deal.distress_signals && deal.distress_signals.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {deal.distress_signals.slice(0, 4).map((signal, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-red-50 text-red-700 rounded text-xs">
                          {signal}
                        </span>
                      ))}
                      {deal.distress_signals.length > 4 && (
                        <span className="px-2 py-0.5 bg-gray-50 text-gray-500 rounded text-xs">
                          +{deal.distress_signals.length - 4} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Scans */}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-semibold text-gray-900">Recent Scans</h2>
          </div>
          <div className="divide-y">
            {recentScans.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No scans recorded yet.
              </div>
            ) : (
              recentScans.map(scan => (
                <div key={scan.id} className="p-4 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${
                        scan.status === 'completed' ? 'bg-green-500' :
                        scan.status === 'running' ? 'bg-yellow-500' : 'bg-red-500'
                      }`} />
                      <span className="text-sm font-medium text-gray-900 capitalize">{scan.scan_type} scan</span>
                      <span className="text-sm text-gray-500">{scan.status}</span>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {new Date(scan.started_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>{scan.listings_scanned} scanned</span>
                    <span>{scan.deals_created} new</span>
                    <span>{scan.deals_updated} updated</span>
                    {scan.high_score_deals > 0 && (
                      <span className="text-red-600 font-medium">{scan.high_score_deals} hot</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

function StatCard({ title, value, icon, color, href }: {
  title: string
  value: number
  icon: string
  color?: string
  href?: string
}) {
  const content = (
    <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className={`text-3xl font-bold mt-1 ${color || 'text-gray-900'}`}>{value}</p>
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  )

  if (href) {
    return <Link href={href}>{content}</Link>
  }
  return content
}
