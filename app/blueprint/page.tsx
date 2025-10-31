import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Star, Sun, Moon, Compass, Sparkles, ChevronRight } from 'lucide-react'

export default async function BlueprintPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: blueprint } = await supabase
    .from('soul_blueprints')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!blueprint) {
    redirect('/blueprint/create')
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
          <Link
            href="/dashboard"
            className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all"
          >
            Dashboard
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        {/* Title Section */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <Sparkles className="w-16 h-16 text-purple-300 animate-pulse" />
          </div>
          <h2 className="text-5xl font-bold text-white mb-4">Your Soul Blueprint</h2>
          <p className="text-purple-200 text-xl">
            Born {new Date(blueprint.birth_date).toLocaleDateString()} at{' '}
            {blueprint.birth_time} in {blueprint.birth_place}
          </p>
        </div>

        {/* Cosmic Signature */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <CosmicCard
            icon={<Sun className="w-10 h-10" />}
            title="Sun Sign"
            value={blueprint.sun_sign}
            description="Your core essence"
            gradient="from-yellow-500 to-orange-500"
          />
          <CosmicCard
            icon={<Moon className="w-10 h-10" />}
            title="Moon Sign"
            value={blueprint.moon_sign}
            description="Your emotional nature"
            gradient="from-blue-500 to-purple-500"
          />
          <CosmicCard
            icon={<Compass className="w-10 h-10" />}
            title="Rising Sign"
            value={blueprint.rising_sign}
            description="How you appear"
            gradient="from-green-500 to-teal-500"
          />
        </div>

        {/* Sacred Manifesto */}
        <Section title="Sacred Manifesto" icon="✨">
          <p className="text-purple-100 text-lg leading-relaxed">
            {blueprint.sacred_manifesto}
          </p>
        </Section>

        {/* Human Design */}
        <Section title="Human Design" icon="🔮">
          <div className="grid md:grid-cols-2 gap-6">
            <InfoCard label="Type" value={blueprint.human_design_type} />
            <InfoCard label="Strategy" value={blueprint.human_design_strategy} />
            <InfoCard label="Authority" value={blueprint.human_design_authority} />
            <InfoCard label="Profile" value={blueprint.human_design_profile} />
          </div>
        </Section>

        {/* Gene Keys */}
        <Section title="Gene Keys" icon="🌟">
          <div className="space-y-4">
            <InfoCard label="Life Purpose" value={blueprint.gene_keys_life_purpose} />
            <InfoCard label="Evolution" value={blueprint.gene_keys_evolution} />
            <InfoCard label="Radiance" value={blueprint.gene_keys_radiance} />
          </div>
        </Section>

        {/* Pillars of Power */}
        <Section title="Pillars of Power" icon="💪">
          <div className="grid md:grid-cols-2 gap-4">
            {blueprint.pillars_of_power.map((pillar: string, index: number) => (
              <div
                key={index}
                className="flex items-start space-x-3 bg-white/5 rounded-lg p-4 border border-white/10"
              >
                <ChevronRight className="w-5 h-5 text-purple-300 mt-0.5 flex-shrink-0" />
                <span className="text-purple-100">{pillar}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Growth Practices */}
        <Section title="Growth Practices" icon="🌱">
          <div className="space-y-3">
            {blueprint.growth_practices.map((practice: string, index: number) => (
              <div
                key={index}
                className="flex items-start space-x-3 bg-white/5 rounded-lg p-4 border border-white/10"
              >
                <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {index + 1}
                </div>
                <span className="text-purple-100">{practice}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Affirmations */}
        <Section title="Daily Affirmations" icon="🙏">
          <div className="space-y-3">
            {blueprint.affirmations.map((affirmation: string, index: number) => (
              <div
                key={index}
                className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg p-4 border border-purple-500/20"
              >
                <p className="text-purple-100 italic text-lg">"{affirmation}"</p>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  )
}

function CosmicCard({
  icon,
  title,
  value,
  description,
  gradient,
}: {
  icon: React.ReactNode
  title: string
  value: string
  description: string
  gradient: string
}) {
  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all">
      <div className={`inline-block p-3 rounded-lg bg-gradient-to-br ${gradient} mb-4`}>
        <div className="text-white">{icon}</div>
      </div>
      <h3 className="text-sm text-purple-300 mb-1">{title}</h3>
      <p className="text-2xl font-bold text-white mb-1">{value}</p>
      <p className="text-sm text-purple-200">{description}</p>
    </div>
  )
}

function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div className="mb-12">
      <h3 className="text-3xl font-bold text-white mb-6 flex items-center space-x-3">
        <span>{icon}</span>
        <span>{title}</span>
      </h3>
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
        {children}
      </div>
    </div>
  )
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white/5 rounded-lg p-4 border border-white/10">
      <p className="text-purple-300 text-sm mb-1">{label}</p>
      <p className="text-white text-lg font-semibold">{value}</p>
    </div>
  )
}
