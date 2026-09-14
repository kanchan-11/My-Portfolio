import { useEffect, useState } from 'react'
import App from './App'
import Draw from './pages/Draw'
import AdminPage from './pages/admin/AdminPage'
import { SiteDataProvider } from './context/SiteDataContext'

/*
  Hash-based routing:
  - #/admin: Full WordPress-style CMS & SQLite Content Manager
  - #/draw: Infinite canvas mandala studio
  - Default / In-page hashes (#work, #projects, etc.): Main portfolio
*/

export default function Root() {
  const [hash, setHash] = useState(() => window.location.hash)

  useEffect(() => {
    const handleHashChange = () => {
      setHash(window.location.hash)
    }

    window.addEventListener('hashchange', handleHashChange)
    window.addEventListener('popstate', handleHashChange)

    return () => {
      window.removeEventListener('hashchange', handleHashChange)
      window.removeEventListener('popstate', handleHashChange)
    }
  }, [])

  const isAdmin = hash.includes('/admin')
  const isDraw = hash.includes('/draw')

  useEffect(() => {
    window.scrollTo(0, 0)
    document.body.style.overflow = ''
    document.body.style.height = ''
    document.documentElement.style.overflow = ''
    document.documentElement.style.height = ''
  }, [isAdmin, isDraw])

  return (
    <SiteDataProvider>
      {isAdmin ? <AdminPage /> : isDraw ? <Draw /> : <App />}
    </SiteDataProvider>
  )
}
