/**
 * Robots.txt configuration
 * Optimized for AI search engines and web crawlers
 */

import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://cosmicgrowth.com'

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/auth/callback',
          '/auth/logout',
          '/_next/',
          '/private/',
          '/*.json$',
        ],
      },
      // Specifically allow AI crawlers
      {
        userAgent: [
          'GPTBot', // ChatGPT
          'ChatGPT-User', // ChatGPT user requests
          'CCBot', // Common Crawl (used by many AI models)
          'anthropic-ai', // Claude
          'Claude-Web', // Claude web browsing
          'PerplexityBot', // Perplexity AI
          'Google-Extended', // Google Bard/Gemini
          'Applebot', // Apple Intelligence
          'Applebot-Extended', // Apple Intelligence extended
          'cohere-ai', // Cohere AI
          'YouBot', // You.com
          'Bytespider', // ByteDance (TikTok) AI
          'Meta-ExternalAgent', // Meta AI
          'OAI-SearchBot', // OpenAI SearchBot
          'ImagesiftBot', // AI image analysis
          'Diffbot', // AI web data extraction
        ],
        allow: '/',
        disallow: [
          '/api/',
          '/auth/callback',
          '/auth/logout',
          '/_next/',
          '/private/',
          '/*.json$',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  }
}
