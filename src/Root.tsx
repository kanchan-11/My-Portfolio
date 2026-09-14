import { useEffect, useState } from 'react'
import Home from './pages/Home'
import WorkPage from './pages/WorkPage'
import ProjectsPage from './pages/ProjectsPage'
import SkillsPage from './pages/SkillsPage'
import StudioPage from './pages/StudioPage'
import ContactPage from './pages/ContactPage'
import Draw from './pages/Draw'
import AdminPage from './pages/admin/AdminPage'
import { SiteDataProvider } from './context/SiteDataContext'

/*
  Multi-Page Hash Routing:
  - #/ or empty: Rethought Home Portal
  - #/work: Career & Experience Timeline
  - #/projects: Projects Showcase
  - #/skills: Skills, Certifications & Education
  - #/studio: Studio & Art Essay
  - #/contact: Contact & Socials
  - #/draw: Infinite Canvas Mandala Studio
  - #/admin: WordPress-Style Content Management System
*/

export default function Root() {
  const [hash, setHash] = useState(() => window.location.hash || '#/')

  useEffect(() => {
    const handleHashChange = () => {
      setHash(window.location.hash || '#/')
    }

    window.addEventListener('hashchange', handleHashChange)
    window.addEventListener('popstate', handleHashChange)

    return () => {
      window.removeEventListener('hashchange', handleHashChange)
      window.removeEventListener('popstate', handleHashChange)
    }
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
    document.body.style.overflow = ''
    document.body.style.height = ''
    document.documentElement.style.overflow = ''
    document.documentElement.style.height = ''
  }, [hash])

  const renderPage = () => {
    const clean = hash.replace(/\/$/, '') || '#/'

    if (clean.startsWith('#/admin')) return <AdminPage />
    if (clean.startsWith('#/draw')) return <Draw />
    if (clean.startsWith('#/work')) return <WorkPage />
    if (clean.startsWith('#/projects')) return <ProjectsPage />
    if (clean.startsWith('#/skills')) return <SkillsPage />
    if (clean.startsWith('#/studio')) return <StudioPage />
    if (clean.startsWith('#/contact')) return <ContactPage />

    return <Home />
  }

  return (
    <SiteDataProvider>
      {renderPage()}
    </SiteDataProvider>
  )
}
