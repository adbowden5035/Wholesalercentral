'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { Sparkles, MapPin, Calendar, Clock, Loader2, Star } from 'lucide-react'
import Link from 'next/link'

export default function CreateBlueprintPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    birth_date: '',
    birth_time: '',
    birth_place: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/blueprint/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate blueprint')
      }

      toast.success('Your Soul Blueprint has been created! ✨')
      router.push('/blueprint')
      router.refresh()
    } catch (error: any) {
      toast.error(error.message || 'Failed to create blueprint')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-pink-900">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="flex items-center space-x-2">
            <Star className="w-8 h-8 text-yellow-400" />
            <h1 className="text-2xl font-bold text-white">Cosmic Growth</h1>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <Sparkles className="w-20 h-20 text-purple-300 animate-pulse" />
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">
            Create Your Soul Blueprint
          </h2>
          <p className="text-purple-200 text-lg">
            Enter your birth details to discover your unique cosmic signature
          </p>
        </div>

        {/* Form */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Birth Date */}
            <div>
              <label
                htmlFor="birth_date"
                className="block text-sm font-medium text-purple-200 mb-2"
              >
                Birth Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-300" />
                <input
                  id="birth_date"
                  type="date"
                  value={formData.birth_date}
                  onChange={(e) =>
                    setFormData({ ...formData, birth_date: e.target.value })
                  }
                  required
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <p className="mt-2 text-sm text-purple-300">
                Your date of birth (required for astrological calculations)
              </p>
            </div>

            {/* Birth Time */}
            <div>
              <label
                htmlFor="birth_time"
                className="block text-sm font-medium text-purple-200 mb-2"
              >
                Birth Time
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-300" />
                <input
                  id="birth_time"
                  type="time"
                  value={formData.birth_time}
                  onChange={(e) =>
                    setFormData({ ...formData, birth_time: e.target.value })
                  }
                  required
                  className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <p className="mt-2 text-sm text-purple-300">
                Your time of birth (required for Rising sign and Human Design)
              </p>
            </div>

            {/* Birth Place */}
            <div>
              <label
                htmlFor="birth_place"
                className="block text-sm font-medium text-purple-200 mb-2"
              >
                Birth Place
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-300" />
                <input
                  id="birth_place"
                  type="text"
                  value={formData.birth_place}
                  onChange={(e) =>
                    setFormData({ ...formData, birth_place: e.target.value })
                  }
                  required
                  placeholder="City, Country"
                  className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <p className="mt-2 text-sm text-purple-300">
                Your place of birth (e.g., "New York, USA" or "London, UK")
              </p>
            </div>

            {/* Info Box */}
            <div className="bg-purple-500/20 border border-purple-500/30 rounded-lg p-4">
              <h4 className="text-purple-200 font-semibold mb-2">
                📍 Why we need this information
              </h4>
              <ul className="text-sm text-purple-200 space-y-1">
                <li>
                  • <strong>Birth Date:</strong> Calculates your Sun, Moon, and planetary positions
                </li>
                <li>
                  • <strong>Birth Time:</strong> Determines your Rising sign and Human Design type
                </li>
                <li>
                  • <strong>Birth Place:</strong> Provides location coordinates for accurate chart calculations
                </li>
              </ul>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 bg-cosmic-gradient text-white rounded-lg font-semibold text-lg hover:opacity-90 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed cosmic-glow flex items-center justify-center"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                  Creating your blueprint...
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6 mr-3" />
                  Generate My Soul Blueprint
                </>
              )}
            </button>
          </form>

          {/* Privacy Note */}
          <div className="mt-6 text-center">
            <p className="text-sm text-purple-300">
              🔒 Your information is encrypted and used only for generating your personalized blueprint
            </p>
          </div>
        </div>

        {/* Back Link */}
        <div className="text-center mt-6">
          <Link href="/dashboard" className="text-purple-300 hover:text-white text-sm">
            ← Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
