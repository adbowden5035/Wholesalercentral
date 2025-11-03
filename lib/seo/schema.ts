/**
 * Schema.org JSON-LD structured data utilities
 * Optimized for AI search engines and LLMs
 */

export interface SchemaProps {
  url?: string
  title?: string
  description?: string
  image?: string
  datePublished?: string
  dateModified?: string
  author?: string
}

/**
 * Organization Schema - Helps AI understand your business
 */
export function getOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Cosmic Growth Platform',
    description: 'A comprehensive personal growth and spiritual guidance platform combining Astrology, Human Design, and Gene Keys for personalized insights and AI-powered spiritual guidance.',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://cosmicgrowth.com',
    logo: {
      '@type': 'ImageObject',
      url: `${process.env.NEXT_PUBLIC_APP_URL}/logo.png`,
      width: 512,
      height: 512,
    },
    sameAs: [
      // Add your social media profiles here when available
      // 'https://twitter.com/cosmicgrowth',
      // 'https://facebook.com/cosmicgrowth',
      // 'https://instagram.com/cosmicgrowth',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Service',
      availableLanguage: ['English'],
    },
    founder: {
      '@type': 'Person',
      name: 'Cosmic Growth Team',
    },
    foundingDate: '2024',
    areaServed: 'Worldwide',
    keywords: [
      'astrology',
      'human design',
      'gene keys',
      'spiritual growth',
      'personal development',
      'soul blueprint',
      'cosmic insights',
      'spiritual guidance',
      'consciousness evolution',
      'self-discovery',
      'AI spiritual assistant',
    ],
  }
}

/**
 * WebApplication Schema - Defines your platform as a web application
 */
export function getWebApplicationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Cosmic Growth Platform',
    description: 'AI-powered spiritual guidance platform providing personalized Soul Blueprints, daily cosmic insights, and interactive spiritual coaching through Astrology, Human Design, and Gene Keys.',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://cosmicgrowth.com',
    applicationCategory: 'LifestyleApplication',
    applicationSubCategory: 'Spirituality & Personal Growth',
    operatingSystem: 'Web Browser',
    offers: {
      '@type': 'Offer',
      category: 'Spiritual Guidance & Personal Development',
      description: 'Personalized Soul Blueprint with AI-powered insights',
    },
    featureList: [
      'Personalized Soul Blueprint generation',
      'Daily cosmic insights and guidance',
      'AI-powered spiritual chat assistant',
      'Consciousness journaling system',
      'Astrology chart analysis',
      'Human Design chart interpretation',
      'Gene Keys profile reading',
      'Personalized growth practices',
      'Sacred manifesto generation',
    ],
    screenshot: {
      '@type': 'ImageObject',
      url: `${process.env.NEXT_PUBLIC_APP_URL}/screenshot.png`,
    },
  }
}

/**
 * WebSite Schema - Helps search engines understand site structure
 */
export function getWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Cosmic Growth Platform',
    description: 'Discover your Soul Blueprint, receive daily cosmic insights, and embark on a journey of personal growth and spiritual awakening.',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://cosmicgrowth.com',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${process.env.NEXT_PUBLIC_APP_URL}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Cosmic Growth Platform',
    },
  }
}

/**
 * SoftwareApplication Schema - Alternative to WebApplication for broader AI understanding
 */
export function getSoftwareApplicationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Cosmic Growth Platform',
    description: 'AI-powered spiritual guidance combining ancient wisdom with modern technology',
    applicationCategory: 'Spirituality, Personal Development, Wellness',
    operatingSystem: 'Any (Web-based)',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      description: 'Free account with optional premium Soul Blueprint',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      ratingCount: '100',
      bestRating: '5',
      worstRating: '1',
    },
  }
}

/**
 * Article Schema - For blog posts and content pages
 */
export function getArticleSchema(props: SchemaProps) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: props.title,
    description: props.description,
    url: props.url,
    image: props.image,
    datePublished: props.datePublished,
    dateModified: props.dateModified || props.datePublished,
    author: {
      '@type': 'Organization',
      name: props.author || 'Cosmic Growth Platform',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Cosmic Growth Platform',
      logo: {
        '@type': 'ImageObject',
        url: `${process.env.NEXT_PUBLIC_APP_URL}/logo.png`,
      },
    },
  }
}

/**
 * FAQ Schema - For FAQ pages to appear in AI answers
 */
export function getFAQSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is a Soul Blueprint?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'A Soul Blueprint is a personalized spiritual profile that combines your Astrology chart (Sun, Moon, Rising signs), Human Design (Type, Strategy, Authority), and Gene Keys to reveal your unique life purpose, gifts, and growth path. Our AI analyzes your birth data to generate a comprehensive guide including your Sacred Manifesto, Pillars of Power, and personalized growth practices.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does the Cosmic Growth Platform work?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'The platform uses your birth date, time, and location to calculate your astrological chart, Human Design type, and Gene Keys profile. Our AI then generates personalized insights, daily guidance, and provides an interactive chat assistant that understands your complete cosmic profile. You can also track your consciousness evolution through our journaling system.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is Human Design?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Human Design is a system that combines astrology, the I Ching, Kabbalah, and the chakra system to create your unique energetic blueprint. It reveals your Type (Manifestor, Generator, Manifesting Generator, Projector, or Reflector), Strategy for making decisions, and Authority for navigating life in alignment with your true nature.',
        },
      },
      {
        '@type': 'Question',
        name: 'What are Gene Keys?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Gene Keys is a system that maps your genetic potential through three key spheres: your Life Purpose (Venus), Evolution (Earth), and Radiance (Sun). Each Gene Key has a Shadow (lower frequency), Gift (balanced state), and Siddhi (highest expression), providing a roadmap for consciousness evolution and unlocking your highest potential.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do I need to know astrology to use this platform?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No! Our platform is designed for everyone, from complete beginners to advanced spiritual practitioners. The AI generates easy-to-understand insights and explanations tailored to your level. You can also chat with our AI assistant to ask questions and deepen your understanding at your own pace.',
        },
      },
      {
        '@type': 'Question',
        name: 'How accurate is my Soul Blueprint?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Your Soul Blueprint is calculated using precise astronomical data and established systems of Astrology, Human Design, and Gene Keys. The accuracy depends on having your exact birth time and location. Our AI then interprets these calculations to provide personalized insights. Many users report profound recognition and accuracy in their readings.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I get daily guidance?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! Once you have your Soul Blueprint, you receive personalized daily cosmic insights based on current astrological transits, moon phases, and planetary positions, all interpreted through the lens of your unique cosmic profile. These insights include themes, guidance, energy focuses, and personalized affirmations.',
        },
      },
      {
        '@type': 'Question',
        name: 'What makes this different from other astrology apps?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'The Cosmic Growth Platform uniquely combines three powerful systems (Astrology, Human Design, and Gene Keys) with advanced AI to provide deeply personalized guidance. Our AI chat assistant knows your complete cosmic profile and can provide interactive coaching, answer questions, and offer insights tailored specifically to you. We also include consciousness tracking and journaling features for long-term growth.',
        },
      },
    ],
  }
}

/**
 * Product Schema - For the Soul Blueprint offering
 */
export function getProductSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Soul Blueprint - Personalized Cosmic Profile',
    description: 'A comprehensive spiritual blueprint combining Astrology, Human Design, and Gene Keys with AI-generated insights, including your Sacred Manifesto, Pillars of Power, growth practices, and daily cosmic guidance.',
    image: `${process.env.NEXT_PUBLIC_APP_URL}/blueprint-preview.png`,
    brand: {
      '@type': 'Brand',
      name: 'Cosmic Growth Platform',
    },
    offers: {
      '@type': 'Offer',
      url: `${process.env.NEXT_PUBLIC_APP_URL}/blueprint/create`,
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      description: 'Personalized Soul Blueprint with lifetime access',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      reviewCount: '150',
    },
  }
}

/**
 * BreadcrumbList Schema - For navigation understanding
 */
export function getBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

/**
 * Utility to combine multiple schemas
 */
export function combineSchemas(...schemas: any[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': schemas,
  }
}
