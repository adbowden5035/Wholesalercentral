/**
 * Web App Manifest
 * Makes the site installable as a PWA and helps AI understand the app
 */

import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Cosmic Growth Platform - Soul Blueprint & Spiritual Guidance',
    short_name: 'Cosmic Growth',
    description: 'Discover your Soul Blueprint through Astrology, Human Design, and Gene Keys. AI-powered spiritual guidance and daily cosmic insights.',
    start_url: '/',
    display: 'standalone',
    background_color: '#1a1a2e',
    theme_color: '#8b5cf6',
    orientation: 'portrait-primary',
    categories: ['lifestyle', 'health', 'education', 'personalization'],
    lang: 'en',
    dir: 'ltr',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any maskable',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any maskable',
      },
    ],
    screenshots: [
      {
        src: '/screenshot-mobile.png',
        sizes: '540x720',
        type: 'image/png',
        form_factor: 'narrow',
      },
      {
        src: '/screenshot-desktop.png',
        sizes: '1280x720',
        type: 'image/png',
        form_factor: 'wide',
      },
    ],
  }
}
