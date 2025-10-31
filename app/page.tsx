import Link from 'next/link'
import { Sparkles, Moon, Star, Compass } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-pink-900">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <Star className="w-20 h-20 text-yellow-400 animate-pulse" />
              <Sparkles className="w-8 h-8 text-purple-300 absolute -top-2 -right-2 animate-float" />
            </div>
          </div>

          <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 animate-fade-in">
            Cosmic Growth Platform
          </h1>

          <p className="text-2xl text-purple-200 mb-8 max-w-3xl mx-auto">
            Discover your Soul Blueprint, receive daily cosmic insights,
            and embark on a transformative journey of personal growth
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link
              href="/auth/signup"
              className="px-8 py-4 bg-cosmic-gradient text-white rounded-lg font-semibold text-lg hover:opacity-90 transition-all hover:scale-105 cosmic-glow"
            >
              Begin Your Journey
            </Link>
            <Link
              href="/auth/login"
              className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white rounded-lg font-semibold text-lg hover:bg-white/20 transition-all border border-white/30"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-20">
          <FeatureCard
            icon={<Compass className="w-12 h-12" />}
            title="Soul Blueprint"
            description="Discover your unique cosmic signature through Astrology, Human Design, and Gene Keys"
          />
          <FeatureCard
            icon={<Moon className="w-12 h-12" />}
            title="Daily Insights"
            description="Receive personalized daily guidance aligned with your cosmic profile"
          />
          <FeatureCard
            icon={<Sparkles className="w-12 h-12" />}
            title="AI Guidance"
            description="Chat with an AI assistant that knows your complete spiritual blueprint"
          />
          <FeatureCard
            icon={<Star className="w-12 h-12" />}
            title="Journal & Grow"
            description="Track your consciousness evolution through guided journaling"
          />
        </div>
      </div>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all hover:scale-105">
      <div className="text-purple-300 mb-4">{icon}</div>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-purple-200">{description}</p>
    </div>
  )
}
