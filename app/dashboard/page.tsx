import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Sparkles, Moon, Star, BookOpen, MessageCircle, LogOut } from 'lucide-react'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  // Check if user has a blueprint
  const { data: blueprint } = await supabase
    .from('soul_blueprints')
    .select('*')
    .eq('user_id', user.id)
    .single()

  // Get today's insight
  const today = new Date().toISOString().split('T')[0]
  const { data: dailyInsight } = await supabase
    .from('daily_insights')
    .select('*')
    .eq('user_id', user.id)
    .eq('date', today)
    .single()

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-pink-900">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Star className="w-8 h-8 text-yellow-400" />
            <h1 className="text-2xl font-bold text-white">Cosmic Growth</h1>
          </div>
          <form action="/auth/logout" method="POST">
            <button
              type="submit"
              className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </form>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        {/* Welcome Message */}
        <div className="mb-12">
          <h2 className="text-4xl font-bold text-white mb-2">
            Welcome back, {profile?.full_name || user.email}! ✨
          </h2>
          <p className="text-purple-200 text-lg">Continue your cosmic journey</p>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <DashboardCard
            href={blueprint ? '/blueprint' : '/blueprint/create'}
            icon={<Sparkles className="w-8 h-8" />}
            title="Soul Blueprint"
            description={blueprint ? 'View your blueprint' : 'Create your blueprint'}
            color="from-purple-500 to-pink-500"
          />
          <DashboardCard
            href="/insights"
            icon={<Moon className="w-8 h-8" />}
            title="Daily Insights"
            description={dailyInsight ? "Today's guidance" : 'Generate insights'}
            color="from-blue-500 to-cyan-500"
          />
          <DashboardCard
            href="/journal"
            icon={<BookOpen className="w-8 h-8" />}
            title="Journal"
            description="Track your journey"
            color="from-green-500 to-teal-500"
          />
          <DashboardCard
            href="/chat"
            icon={<MessageCircle className="w-8 h-8" />}
            title="AI Guide"
            description="Chat with your cosmic assistant"
            color="from-orange-500 to-red-500"
          />
        </div>

        {/* Today's Insight Preview */}
        {dailyInsight && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
            <div className="flex items-center space-x-3 mb-4">
              <Moon className="w-6 h-6 text-purple-300" />
              <h3 className="text-2xl font-bold text-white">Today's Cosmic Insight</h3>
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="text-purple-300 font-semibold mb-1">Theme</h4>
                <p className="text-white text-lg">{dailyInsight.theme}</p>
              </div>
              <div>
                <h4 className="text-purple-300 font-semibold mb-1">Guidance</h4>
                <p className="text-purple-100">{dailyInsight.guidance}</p>
              </div>
              <Link
                href="/insights"
                className="inline-block mt-4 text-purple-300 hover:text-white font-semibold"
              >
                View full insight →
              </Link>
            </div>
          </div>
        )}

        {/* No Blueprint CTA */}
        {!blueprint && (
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-lg rounded-2xl p-8 border border-purple-500/30 mt-8">
            <h3 className="text-2xl font-bold text-white mb-3">
              🌟 Discover Your Soul Blueprint
            </h3>
            <p className="text-purple-100 mb-6">
              Unlock your unique cosmic signature combining Astrology, Human Design, and Gene Keys.
              Get personalized insights, growth practices, and daily guidance tailored specifically to you.
            </p>
            <Link
              href="/blueprint/create"
              className="inline-block px-8 py-4 bg-cosmic-gradient text-white rounded-lg font-semibold hover:opacity-90 transition-all hover:scale-105 cosmic-glow"
            >
              Create Your Blueprint
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function DashboardCard({
  href,
  icon,
  title,
  description,
  color,
}: {
  href: string
  icon: React.ReactNode
  title: string
  description: string
  color: string
}) {
  return (
    <Link
      href={href}
      className="group bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all hover:scale-105 cursor-pointer"
    >
      <div className={`inline-block p-3 rounded-lg bg-gradient-to-br ${color} mb-4`}>
        <div className="text-white">{icon}</div>
      </div>
      <h3 className="text-xl font-bold text-white mb-2 group-hover:text-purple-200 transition-colors">
        {title}
      </h3>
      <p className="text-purple-200">{description}</p>
    </Link>
  )
}
