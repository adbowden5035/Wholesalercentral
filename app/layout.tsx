import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Cosmic Growth Platform - Your Spiritual Journey',
  description: 'Discover your Soul Blueprint, receive daily cosmic insights, and embark on a journey of personal growth and spiritual awakening.',
  keywords: ['astrology', 'human design', 'gene keys', 'spiritual growth', 'personal development'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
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
