import type { ReactNode } from 'react'
import InkPen from './InkPen'
import Navbar from './Navbar'
import Footer from './Footer'

interface PageLayoutProps {
  children: ReactNode
}

export default function PageLayout({ children }: PageLayoutProps) {
  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-clip bg-paper text-ink selection:bg-vermillion selection:text-paper">
      {/* Interactive ink trail cursor canvas */}
      <InkPen />

      {/* Dynamic top navigation header */}
      <Navbar />

      {/* Page Content */}
      <div className="pt-20 w-full max-w-full overflow-x-clip">
        {children}
      </div>

      {/* Dynamic footer */}
      <Footer />
    </div>
  )
}
