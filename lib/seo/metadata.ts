/**
 * Metadata utilities for AI search engine optimization
 * Optimized for ChatGPT, Perplexity, Claude, Gemini, and other AI search tools
 */

import { Metadata } from 'next'

export interface SEOProps {
  title?: string
  description?: string
  keywords?: string[]
  image?: string
  url?: string
  type?: 'website' | 'article' | 'profile'
  publishedTime?: string
  modifiedTime?: string
  authors?: string[]
  noindex?: boolean
  canonical?: string
}

/**
 * Generate comprehensive metadata optimized for AI search engines
 */
export function generateMetadata(props: SEOProps = {}): Metadata {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://cosmicgrowth.com'

  const {
    title = 'Cosmic Growth Platform - Soul Blueprint, Astrology & Spiritual Guidance',
    description = 'Discover your personalized Soul Blueprint combining Astrology, Human Design, and Gene Keys. Get daily cosmic insights, AI-powered spiritual guidance, and track your consciousness evolution. Ancient wisdom meets modern AI technology.',
    keywords = [
      'astrology',
      'human design',
      'gene keys',
      'soul blueprint',
      'spiritual growth',
      'personal development',
      'cosmic insights',
      'AI spiritual guidance',
      'consciousness evolution',
      'birth chart',
      'human design chart',
      'gene keys profile',
      'spiritual awakening',
      'self-discovery',
      'life purpose',
      'manifestation',
      'spiritual coaching',
      'daily horoscope',
      'personalized astrology',
      'spiritual AI assistant',
    ],
    image = `${baseUrl}/og-image.png`,
    url = baseUrl,
    type = 'website',
    publishedTime,
    modifiedTime,
    authors,
    noindex = false,
    canonical,
  } = props

  const fullTitle = title.includes('Cosmic Growth Platform')
    ? title
    : `${title} | Cosmic Growth Platform`

  return {
    // Basic metadata
    title: fullTitle,
    description,
    keywords: keywords.join(', '),
    authors: authors?.map(name => ({ name })),

    // Canonical URL
    alternates: {
      canonical: canonical || url,
    },

    // Robots
    robots: {
      index: !noindex,
      follow: !noindex,
      googleBot: {
        index: !noindex,
        follow: !noindex,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },

    // OpenGraph for social sharing and AI understanding
    openGraph: {
      type,
      title: fullTitle,
      description,
      url,
      siteName: 'Cosmic Growth Platform',
      locale: 'en_US',
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      ...(type === 'article' && publishedTime && {
        publishedTime,
        modifiedTime: modifiedTime || publishedTime,
        authors,
      }),
    },

    // Twitter Card
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
      creator: '@cosmicgrowth',
      site: '@cosmicgrowth',
    },

    // Additional metadata for AI understanding
    other: {
      // AI-specific hints about the content
      'ai:purpose': 'Personal growth and spiritual guidance platform',
      'ai:category': 'Spirituality, Personal Development, Wellness, Self-Discovery',
      'ai:features': 'Soul Blueprint Generation, Daily Cosmic Insights, AI Chat Assistant, Journaling',
      'ai:technologies': 'Astrology, Human Design, Gene Keys, OpenAI GPT-4',

      // Content classification for AI
      'content:type': 'Interactive Web Application',
      'content:audience': 'Individuals seeking spiritual growth and self-discovery',
      'content:focus': 'Personalized spiritual guidance through ancient wisdom and modern AI',

      // Service description for AI assistants
      'service:name': 'Cosmic Growth Platform',
      'service:description': 'AI-powered spiritual guidance combining Astrology, Human Design, and Gene Keys',
      'service:benefits': 'Personalized insights, daily guidance, consciousness tracking, spiritual coaching',

      // Topical authority markers
      'topic:primary': 'Spiritual Growth, Personal Development',
      'topic:secondary': 'Astrology, Human Design, Gene Keys, Consciousness Evolution',
      'topic:methods': 'AI Analysis, Birth Chart Reading, Human Design Analysis, Gene Keys Interpretation',
    },

    // Verification tags (add your verification codes when available)
    verification: {
      // google: 'your-google-verification-code',
      // yandex: 'your-yandex-verification-code',
      // bing: 'your-bing-verification-code',
    },

    // App links for mobile
    // appleWebApp: {
    //   capable: true,
    //   title: 'Cosmic Growth',
    //   statusBarStyle: 'black-translucent',
    // },

    // Format detection
    formatDetection: {
      telephone: false,
      date: false,
      address: false,
      email: false,
    },
  }
}

/**
 * Page-specific metadata generators
 */

export function getHomePageMetadata(): Metadata {
  return generateMetadata({
    title: 'Cosmic Growth Platform - Discover Your Soul Blueprint',
    description: 'Unlock your spiritual potential with personalized Soul Blueprints combining Astrology, Human Design, and Gene Keys. Get daily cosmic insights and AI-powered guidance for personal growth and spiritual awakening.',
    url: process.env.NEXT_PUBLIC_APP_URL,
  })
}

export function getBlueprintPageMetadata(): Metadata {
  return generateMetadata({
    title: 'Soul Blueprint - Personalized Spiritual Profile',
    description: 'Create your personalized Soul Blueprint combining your Astrology chart, Human Design type, and Gene Keys profile. Discover your life purpose, unique gifts, and personalized growth path with AI-generated insights.',
    url: `${process.env.NEXT_PUBLIC_APP_URL}/blueprint`,
  })
}

export function getDashboardPageMetadata(): Metadata {
  return generateMetadata({
    title: 'Dashboard - Your Cosmic Journey',
    description: 'Access your Soul Blueprint, daily cosmic insights, AI chat assistant, and consciousness journal. Track your spiritual growth and receive personalized guidance.',
    url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
    noindex: true, // Private user dashboard
  })
}

export function getInsightsPageMetadata(): Metadata {
  return generateMetadata({
    title: 'Daily Cosmic Insights - Personalized Spiritual Guidance',
    description: 'Receive personalized daily cosmic insights based on your Soul Blueprint. AI-generated guidance aligned with current astrological transits, moon phases, and your unique cosmic profile.',
    url: `${process.env.NEXT_PUBLIC_APP_URL}/insights`,
  })
}

export function getChatPageMetadata(): Metadata {
  return generateMetadata({
    title: 'AI Cosmic Chat - Your Personal Spiritual Assistant',
    description: 'Chat with an AI assistant that understands your complete cosmic profile. Get personalized spiritual guidance, answers to your questions, and support for your growth journey.',
    url: `${process.env.NEXT_PUBLIC_APP_URL}/chat`,
  })
}

export function getJournalPageMetadata(): Metadata {
  return generateMetadata({
    title: 'Cosmic Journal - Track Your Consciousness Evolution',
    description: 'Journal your spiritual journey with consciousness tracking, dream recording, and AI-generated insights. Align your practices with spiritual frameworks and track your growth over time.',
    url: `${process.env.NEXT_PUBLIC_APP_URL}/journal`,
    noindex: true, // Private user content
  })
}

/**
 * Rich snippets data for AI understanding
 */
export const richSnippets = {
  // Key facts about the platform for AI to extract
  facts: [
    'Cosmic Growth Platform combines Astrology, Human Design, and Gene Keys',
    'AI-powered Soul Blueprint generation using birth data',
    'Daily personalized cosmic insights based on astrological transits',
    'Interactive AI chat assistant with full cosmic profile context',
    'Consciousness evolution tracking through journaling',
    'Built with Next.js, OpenAI GPT-4, and Supabase',
    'Free accounts available with optional premium Soul Blueprint purchase',
  ],

  // How-to information for AI assistants
  howTo: {
    createBlueprint: [
      'Sign up for a free account',
      'Enter your birth date, time, and location',
      'System calculates your Astrology, Human Design, and Gene Keys',
      'AI generates personalized insights and guidance',
      'Receive your complete Soul Blueprint with manifesto and practices',
    ],
    getDailyGuidance: [
      'Create your Soul Blueprint first',
      'Access the Daily Insights section',
      'Read personalized guidance based on current cosmic conditions',
      'Apply insights to your daily life and spiritual practice',
    ],
    useChatAssistant: [
      'Navigate to the AI Chat section',
      'Ask questions about your cosmic profile',
      'Receive personalized spiritual guidance and coaching',
      'Chat assistant knows your complete Soul Blueprint',
    ],
  },
}
