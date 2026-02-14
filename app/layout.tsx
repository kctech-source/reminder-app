import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Remindrift - Cross-Device Reminder System',
  description: 'A powerful, cross-device, context-aware reminder system',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

