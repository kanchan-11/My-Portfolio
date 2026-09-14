import type { ReactNode } from 'react'
import InkPen from './InkPen'
import Navbar from './Navbar'
import Footer from './Footer'

interface PageLayoutProps {
  children: ReactNode
}

export default function PageLayout({ children }: PageLayoutProps) {
  return (
    <div className="relative min-h-screen bg-paper text-ink selection:bg-vermillion selection:text-paper">
      {/* Interactive ink trail cursor canvas */}
      <InkPen />

      {/* Dynamic top navigation header */}
      <Navbar />

      {/* Page Content */}
      <div className="pt-20">
        {children}
      </div>

      {/* Dynamic footer */}
      <Footer />
    </div>
  )
}
