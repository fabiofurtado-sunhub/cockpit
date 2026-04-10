import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'BI CRM Cimerian',
  description: 'Dashboard de Business Intelligence integrado ao Ploomes CRM',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, padding: 0, background: '#0D0F1C', color: '#fff', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        {children}
      </body>
    </html>
  )
}
