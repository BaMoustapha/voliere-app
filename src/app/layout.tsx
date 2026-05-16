import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '@/contexts/AuthContext'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Volière — Baay Pitàq',
  description: 'Gestion de volière de pigeons',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={inter.className} suppressHydrationWarning>
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#1A1D27',
                color:      '#E8E9F0',
                border:     '1px solid #2E3348',
                fontSize:   '14px',
              },
              success: { iconTheme: { primary: '#34D399', secondary: '#1A1D27' } },
              error:   { iconTheme: { primary: '#F87171', secondary: '#1A1D27' } },
            }}
          />
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
