import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import { getHomePageMetadata } from '@/lib/seo/metadata'
import {
  getOrganizationSchema,
  getWebApplicationSchema,
  getWebSiteSchema,
  getFAQSchema,
  combineSchemas,
} from '@/lib/seo/schema'

const inter = Inter({ subsets: ['latin'] })

// Comprehensive metadata optimized for AI search engines
export const metadata: Metadata = getHomePageMetadata()

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Combine multiple Schema.org schemas for comprehensive AI understanding
  const schema = combineSchemas(
    getOrganizationSchema(),
    getWebApplicationSchema(),
    getWebSiteSchema(),
    getFAQSchema()
  )

  return (
    <html lang="en">
      <head>
        {/* Schema.org JSON-LD structured data for AI search engines */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />

        {/* Additional meta tags for AI optimization */}
        <meta name="theme-color" content="#8b5cf6" />
        <meta name="color-scheme" content="dark light" />

        {/* AI-specific meta tags */}
        <meta name="ai-content-declaration" content="This site uses AI to generate personalized spiritual guidance based on established systems of Astrology, Human Design, and Gene Keys. All AI-generated content is clearly labeled and meant to support personal growth and self-discovery." />

        {/* Semantic markup hints */}
        <meta property="site:purpose" content="Spiritual guidance and personal development platform combining ancient wisdom with modern AI technology" />
        <meta property="site:primary-function" content="Generate personalized Soul Blueprints, provide daily cosmic insights, offer AI spiritual coaching" />
        <meta property="site:user-benefit" content="Discover life purpose, understand cosmic blueprint, receive personalized guidance, track consciousness evolution" />

        {/* Mobile optimization */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Cosmic Growth" />

        {/* Language and locale */}
        <meta property="og:locale" content="en_US" />
        <meta httpEquiv="content-language" content="en" />

        {/* Preconnect to external resources */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className={inter.className}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1a1a2e',
              color: '#fff',
              border: '1px solid #8b5cf6',
            },
          }}
        />
      </body>
    </html>
  )
}
