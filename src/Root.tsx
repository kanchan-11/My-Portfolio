import { useEffect, useState } from 'react'
import Home from './pages/Home'
import WorkPage from './pages/WorkPage'
import ProjectsPage from './pages/ProjectsPage'
import SkillsPage from './pages/SkillsPage'
import StudioPage from './pages/StudioPage'
import ContactPage from './pages/ContactPage'
import Draw from './pages/Draw'
import AdminPage from './pages/admin/AdminPage'
import SitemapPage from './pages/SitemapPage'
import { SiteDataProvider, useSiteData } from './context/SiteDataContext'
import MandalaLoader from './components/MandalaLoader'
import { usePageSeo } from './lib/seo'
import { SITE_BASE_PATH, stripSiteBasePath } from './lib/sitePath'

/*
  Multi-Page Clean Path Routing:
  - / or empty: Rethought Home Portal
  - /work: Career & Experience Timeline
  - /projects: Projects Showcase
  - /skills: Skills, Certifications & Education (supports ?category=<slug>)
  - /studio: Studio & Art Essay
  - /contact: Contact & Socials
  - /draw: Infinite Canvas Mandala Studio
  - /sitemap: Interactive HTML Sitemap & Directory
  - /admin: Content Management System
*/

const getPathFromLocation = () => {
  // Gracefully migrate any legacy hash-based URLs (e.g. #/skills -> /skills)
  if (typeof window !== 'undefined' && window.location.hash.startsWith('#/')) {
    const cleanTarget = window.location.hash.slice(1) // e.g. /skills or /skills?category=languages
    window.history.replaceState(null, '', cleanTarget)
    return cleanTarget.split('?')[0].split('#')[0].replace(/\/$/, '') || '/'
  }
  return typeof window !== 'undefined'
    ? stripSiteBasePath(window.location.pathname).replace(/\/$/, '') || '/'
    : '/'
}

export default function Root() {
  const [path, setPath] = useState(getPathFromLocation)
  const [, setSearch] = useState(() => (typeof window !== 'undefined' ? window.location.search : ''))

  useEffect(() => {
    const handleLocationChange = () => {
      setPath(getPathFromLocation())
      setSearch(window.location.search)
    }

    // Intercept relative internal link clicks for seamless SPA navigation without hard page reload
    const handleAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) {
        return
      }
      const anchor = (e.target as HTMLElement).closest('a')
      if (!anchor) return

      const href = anchor.getAttribute('href')
      if (!href) return

      // Intercept local pathname links (e.g. /work, /skills, /skills?category=languages)
      if (
        href.startsWith('/') &&
        !href.startsWith('//') &&
        !href.startsWith('/api') &&
        !href.startsWith('/uploads') &&
        !anchor.hasAttribute('download') &&
        anchor.getAttribute('target') !== '_blank'
      ) {
        e.preventDefault()
        const routePath = stripSiteBasePath(href)
        const targetHref = `${SITE_BASE_PATH}${routePath === '/' ? '/' : routePath}`
        const currentFull = window.location.pathname + window.location.search + window.location.hash
        if (currentFull !== targetHref) {
          window.history.pushState(null, '', targetHref)
          handleLocationChange()
        }
      }
    }

    window.addEventListener('popstate', handleLocationChange)
    window.addEventListener('hashchange', handleLocationChange)
    document.addEventListener('click', handleAnchorClick)

    return () => {
      window.removeEventListener('popstate', handleLocationChange)
      window.removeEventListener('hashchange', handleLocationChange)
      document.removeEventListener('click', handleAnchorClick)
    }
  }, [])

  useEffect(() => {
    if (!window.location.search.includes('category=')) {
      window.scrollTo(0, 0)
    }
    document.body.style.overflow = ''
    document.body.style.height = ''
    document.documentElement.style.overflow = ''
    document.documentElement.style.height = ''
  }, [path])

  const renderPage = () => {
    if (path.startsWith('/admin')) return <AdminPage path={path} />
    if (path.startsWith('/draw')) return <Draw />
    if (path.startsWith('/work')) return <WorkPage />
    if (path.startsWith('/projects')) return <ProjectsPage />
    if (path.startsWith('/skills')) return <SkillsPage />
    if (path.startsWith('/studio')) return <StudioPage />
    if (path.startsWith('/contact')) return <ContactPage />
    if (path.startsWith('/sitemap')) return <SitemapPage />

    return <Home />
  }

  return (
    <SiteDataProvider>
      <RootContent path={path} renderPage={renderPage} />
    </SiteDataProvider>
  )
}

function RootContent({
  path,
  renderPage,
}: {
  path: string
  renderPage: () => React.ReactNode
}) {
  const { siteData, loading } = useSiteData()
  const isAdmin = path.startsWith('/admin')

  // Automatically synchronize SEO metadata, document title, canonical link, and JSON-LD schema
  usePageSeo(path, siteData)
  const [showLoader, setShowLoader] = useState(() => {
    if (typeof window === 'undefined') return false
    const currentPath = window.location.pathname
    const currentHash = window.location.hash
    if (currentPath.startsWith('/admin') || currentHash.startsWith('#/admin')) {
      return false
    }
    return true
  })

  return (
    <>
      {showLoader && !isAdmin && (
        <MandalaLoader
          isDataReady={!loading}
          onComplete={() => setShowLoader(false)}
        />
      )}
      {renderPage()}
    </>
  )
}

