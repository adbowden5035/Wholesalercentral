'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { createBrowserClient } from '@supabase/ssr'
import type { Deal, DealStatus } from '@/types/deal-hunter'

const STATUS_OPTIONS: DealStatus[] = ['new', 'reviewing', 'contacted', 'offer_made', 'under_contract', 'passed', 'closed', 'dead']

function formatCurrency(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

function getScoreBadge(score: number) {
  if (score >= 80) return { label: 'HOT', bg: 'bg-red-100 text-red-800' }
  if (score >= 65) return { label: 'STRONG', bg: 'bg-orange-100 text-orange-800' }
  if (score >= 50) return { label: 'REVIEW', bg: 'bg-yellow-100 text-yellow-800' }
  return { label: 'LOW', bg: 'bg-gray-100 text-gray-600' }
}

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [minScoreFilter, setMinScoreFilter] = useState<string>('')
  const [sortBy, setSortBy] = useState('deal_score')
  const [sortDir, setSortDir] = useState('desc')
  const limit = 20

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const loadDeals = useCallback(async () => {
    setLoading(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const params = new URLSearchParams({
        limit: String(limit),
        offset: String(page * limit),
        sortBy,
        sortDir,
      })
      if (statusFilter) params.set('status', statusFilter)
      if (minScoreFilter) params.set('minScore', minScoreFilter)

      const response = await fetch(`/api/deal-hunter/deals?${params}`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      })

      const data = await response.json()
      if (data.success) {
        setDeals(data.data)
        setTotal(data.pagination?.total || 0)
      }
    } catch (error) {
      console.error('Failed to load deals:', error)
    } finally {
      setLoading(false)
    }
  }, [supabase, page, statusFilter, minScoreFilter, sortBy, sortDir])

  useEffect(() => {
    loadDeals()
  }, [loadDeals])

  const updateDealStatus = async (dealId: string, newStatus: DealStatus) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      await fetch('/api/deal-hunter/deals', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ dealId, status: newStatus }),
      })

      await loadDeals()
    } catch (error) {
      console.error('Failed to update deal:', error)
    }
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/deal-hunter" className="text-gray-400 hover:text-gray-600">&larr;</Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">All Deals</h1>
                <p className="text-sm text-gray-500">{total} deals found</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border p-4 mb-6 flex flex-wrap gap-4 items-center">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setPage(0) }}
              className="block w-36 rounded-md border-gray-300 text-sm focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Min Score</label>
            <select
              value={minScoreFilter}
              onChange={e => { setMinScoreFilter(e.target.value); setPage(0) }}
              className="block w-32 rounded-md border-gray-300 text-sm focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Any score</option>
              <option value="80">80+ (Hot)</option>
              <option value="65">65+ (Strong)</option>
              <option value="50">50+ (Review)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Sort By</label>
            <select
              value={`${sortBy}:${sortDir}`}
              onChange={e => {
                const [field, dir] = e.target.value.split(':')
                setSortBy(field)
                setSortDir(dir)
                setPage(0)
              }}
              className="block w-44 rounded-md border-gray-300 text-sm focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="deal_score:desc">Score (High to Low)</option>
              <option value="deal_score:asc">Score (Low to High)</option>
              <option value="list_price:asc">Price (Low to High)</option>
              <option value="list_price:desc">Price (High to Low)</option>
              <option value="created_at:desc">Newest First</option>
              <option value="potential_profit:desc">Profit (High to Low)</option>
            </select>
          </div>
        </div>

        {/* Deals List */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto" />
              <p className="mt-3 text-gray-500 text-sm">Loading deals...</p>
            </div>
          ) : deals.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              No deals match your filters.
            </div>
          ) : (
            <>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Property</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ARV</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Profit</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Signals</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {deals.map(deal => {
                    const badge = getScoreBadge(deal.deal_score)
                    return (
                      <tr key={deal.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${badge.bg}`}>
                            {deal.deal_score} {badge.label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-gray-900 text-sm">{deal.address}</div>
                          <div className="text-xs text-gray-500">
                            {deal.city}, {deal.state} {deal.zip_code}
                            {deal.bedrooms && ` | ${deal.bedrooms}bd/${deal.bathrooms}ba`}
                            {deal.sqft && ` | ${deal.sqft.toLocaleString()}sf`}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {formatCurrency(deal.list_price)}
                          {deal.price_per_sqft && (
                            <div className="text-xs text-gray-500">${deal.price_per_sqft}/sf</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {deal.arv ? formatCurrency(deal.arv) : '-'}
                          {deal.arv && deal.arv_confidence && (
                            <div className="text-xs text-gray-400">{deal.arv_confidence}% conf</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {deal.potential_profit ? (
                            <span className="text-green-600 font-medium">
                              {formatCurrency(deal.potential_profit)}
                            </span>
                          ) : '-'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1 max-w-[200px]">
                            {(deal.distress_signals || []).slice(0, 2).map((s, i) => (
                              <span key={i} className="px-1.5 py-0.5 bg-red-50 text-red-700 rounded text-xs whitespace-nowrap">
                                {s}
                              </span>
                            ))}
                            {(deal.distress_signals || []).length > 2 && (
                              <span className="text-xs text-gray-400">+{deal.distress_signals.length - 2}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={deal.deal_status}
                            onChange={e => updateDealStatus(deal.id, e.target.value as DealStatus)}
                            className="text-xs rounded border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                          >
                            {STATUS_OPTIONS.map(s => (
                              <option key={s} value={s}>{s.replace('_', ' ')}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-4 py-3 border-t flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    Showing {page * limit + 1}-{Math.min((page + 1) * limit, total)} of {total}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage(p => Math.max(0, p - 1))}
                      disabled={page === 0}
                      className="px-3 py-1 text-sm rounded border hover:bg-gray-50 disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setPage(p => p + 1)}
                      disabled={page >= totalPages - 1}
                      className="px-3 py-1 text-sm rounded border hover:bg-gray-50 disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
