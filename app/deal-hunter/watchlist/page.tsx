'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { createBrowserClient } from '@supabase/ssr'
import type { WatchlistItem } from '@/types/deal-hunter'

function formatCurrency(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const loadWatchlist = useCallback(async () => {
    setLoading(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const response = await fetch('/api/deal-hunter/watchlist?activeOnly=true&limit=50', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      })

      const data = await response.json()
      if (data.success) {
        setItems(data.data)
        setTotal(data.pagination?.total || 0)
      }
    } catch (error) {
      console.error('Failed to load watchlist:', error)
    } finally {
      setLoading(false)
    }
  }, [supabase])

  useEffect(() => {
    loadWatchlist()
  }, [loadWatchlist])

  const removeItem = async (watchlistId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      await fetch('/api/deal-hunter/watchlist', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ watchlistId }),
      })

      await loadWatchlist()
    } catch (error) {
      console.error('Failed to remove from watchlist:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link href="/deal-hunter" className="text-gray-400 hover:text-gray-600">&larr;</Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Watch List</h1>
              <p className="text-sm text-gray-500">{total} properties being monitored</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto" />
              <p className="mt-3 text-gray-500 text-sm">Loading watchlist...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <div className="text-4xl mb-3">👁️</div>
              <p>No properties on your watch list yet.</p>
              <p className="text-sm mt-1">Properties you pass on are automatically added here.</p>
            </div>
          ) : (
            <div className="divide-y">
              {items.map(item => (
                <div key={item.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-medium text-gray-900">
                          {item.deal?.address || 'Unknown address'}
                        </h3>
                        {item.total_price_drop > 0 && (
                          <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                            Price dropped!
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-sm text-gray-500">
                        {item.deal?.city}, {item.deal?.state} {item.deal?.zip_code}
                        <span className="mx-2">&middot;</span>
                        <span className="italic">{item.watch_reason}</span>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400 line-through text-sm">
                          {formatCurrency(item.price_at_watch)}
                        </span>
                        <span className={`font-semibold ${item.current_price < item.price_at_watch ? 'text-green-600' : 'text-gray-900'}`}>
                          {formatCurrency(item.current_price)}
                        </span>
                      </div>
                      {item.total_price_drop > 0 && (
                        <div className="text-sm text-green-600">
                          -{formatCurrency(item.total_price_drop)} ({item.total_price_drop_pct.toFixed(1)}%)
                        </div>
                      )}
                      {item.target_price && (
                        <div className="text-xs text-gray-400 mt-1">
                          Target: {formatCurrency(item.target_price)}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="ml-4 text-gray-400 hover:text-red-500 text-sm"
                      title="Remove from watchlist"
                    >
                      &times;
                    </button>
                  </div>
                  {item.price_changes && item.price_changes.length > 0 && (
                    <div className="mt-2 flex gap-2 flex-wrap">
                      {item.price_changes.map((change, idx) => (
                        <span
                          key={idx}
                          className={`text-xs px-2 py-0.5 rounded ${
                            change.change < 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {change.date}: {change.change < 0 ? '' : '+'}{formatCurrency(change.change)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
