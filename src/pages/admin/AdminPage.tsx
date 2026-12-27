import { useState, useEffect } from 'react'
import { useSiteData } from '../../context/SiteDataContext'
import AdminLogin from './AdminLogin'
import DashboardTab from './tabs/DashboardTab'
import HeaderNavTab from './tabs/HeaderNavTab'
import ProfileHeroTab from './tabs/ProfileHeroTab'
import ExperienceTab from './tabs/ExperienceTab'
import ProjectsTab from './tabs/ProjectsTab'
import SkillsTab from './tabs/SkillsTab'
import CertsEduTab from './tabs/CertsEduTab'
import StudioTab from './tabs/StudioTab'
import ContactTab from './tabs/ContactTab'
import FooterTab from './tabs/FooterTab'
import BackupRestoreTab from './tabs/BackupRestoreTab'
import SettingsTab from './tabs/SettingsTab'
import ResumeBuilderTab from './tabs/ResumeBuilderTab'

type TabKey =
  | 'dashboard'
  | 'resume-builder'
  | 'header'
  | 'profile'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'certs-edu'
  | 'studio'
  | 'contact'
  | 'footer'
  | 'backup-restore'
  | 'settings'

interface TabItem {
  id: TabKey
  label: string
  icon: string
}

const TABS: TabItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'resume-builder', label: 'Resume Builder (AI)', icon: '📄' },
  { id: 'header', label: 'Header & Nav', icon: '🏷️' },
  { id: 'profile', label: 'Hero & Profile', icon: '👤' },
  { id: 'experience', label: 'Experience (Work)', icon: '💼' },
  { id: 'projects', label: 'Projects', icon: '🚀' },
  { id: 'skills', label: 'Skills & Toolkit', icon: '🛠️' },
  { id: 'certs-edu', label: 'Certs & Education', icon: '🎓' },
  { id: 'studio', label: 'Studio & Art', icon: '🎨' },
  { id: 'contact', label: 'Contact & Socials', icon: '📬' },
  { id: 'footer', label: 'Footer', icon: '🦶' },
  { id: 'backup-restore', label: 'Backup & Restore', icon: '💾' },
  { id: 'settings', label: 'Settings & Security', icon: '⚙️' },
]

const getTabFromPath = (pathname: string): TabKey => {
  const clean = pathname.replace(/^\/+|\/+$/g, '')
  const parts = clean.split('/')
  if (parts[0] === 'admin' && parts[1]) {
    const matched = TABS.find((t) => t.id === parts[1])
    if (matched) return matched.id
  }
  return 'dashboard'
}

export default function AdminPage({ path }: { path?: string }) {
  const { siteData, refresh } = useSiteData()
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('portfolio_admin_token'))
  const [username, setUsername] = useState<string>(() => {
    try {
      const user = JSON.parse(localStorage.getItem('portfolio_admin_user') || '{}')
      return user.username || 'admin'
    } catch {
      return 'admin'
    }
  })
  const [activeTab, setActiveTab] = useState<TabKey>(() => {
    if (typeof window !== 'undefined') {
      return getTabFromPath(path || window.location.pathname)
    }
    return 'dashboard'
  })
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  // Synchronize when path prop changes from parent router
  useEffect(() => {
    if (path) {
      setActiveTab(getTabFromPath(path))
    }
  }, [path])

  // Synchronize on browser Back / Forward popstate
  useEffect(() => {
    const handlePopState = () => {
      setActiveTab(getTabFromPath(window.location.pathname))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigateToTab = (tabId: TabKey) => {
    setActiveTab(tabId)
    const targetUrl = tabId === 'dashboard' ? '/admin' : `/admin/${tabId}`
    if (typeof window !== 'undefined' && window.location.pathname !== targetUrl) {
      window.history.pushState(null, '', targetUrl)
    }
  }

  useEffect(() => {
    if (!token) return
    // Verify token validity
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) {
          handleLogout()
        }
      })
      .catch(() => handleLogout())
  }, [token])

  const handleLoginSuccess = (newToken: string, user: string) => {
    setToken(newToken)
    setUsername(user)
  }

  const handleLogout = () => {
    localStorage.removeItem('portfolio_admin_token')
    localStorage.removeItem('portfolio_admin_user')
    setToken(null)
  }

  if (!token) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />
  }

  return (
    <div className="flex min-h-screen bg-paper text-ink">
      {/* Sidebar for Desktop */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-paper-edge bg-paper-deep/40 lg:flex">
        <div className="border-b border-paper-edge p-5">
          <a href="#top" className="display-lg text-lg tracking-tight">
            {siteData.header.brandFirst}{' '}
            <span className="italic text-vermillion">{siteData.header.brandLast}</span>
          </a>
          <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-widest text-vermillion">
            WordPress CMS · SQLite
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            const href = tab.id === 'dashboard' ? '/admin' : `/admin/${tab.id}`
            return (
              <a
                key={tab.id}
                href={href}
                onClick={(e) => {
                  e.preventDefault()
                  navigateToTab(tab.id)
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-ink text-paper shadow-sm font-semibold'
                    : 'text-ink-soft hover:bg-paper hover:text-ink'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </a>
            )
          })}
        </nav>

        <div className="border-t border-paper-edge p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-ink-faint">User: {username}</span>
            <button
              onClick={handleLogout}
              className="font-mono text-vermillion hover:underline"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-paper-edge bg-paper/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="rounded-lg border border-paper-edge p-2 text-ink lg:hidden"
            >
              ☰
            </button>
            <h1 className="font-mono text-sm tracking-wider uppercase text-ink font-semibold">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="#top"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-paper-edge bg-paper px-3.5 py-1.5 font-mono text-xs text-ink transition-colors hover:border-vermillion hover:text-vermillion"
            >
              View Live Site ↗
            </a>
            <button
              onClick={handleLogout}
              className="hidden sm:block font-mono text-xs text-ink-soft hover:text-vermillion"
            >
              Log out
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Nav */}
        {mobileNavOpen && (
          <div className="border-b border-paper-edge bg-paper p-3 lg:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              {TABS.map((tab) => {
                const href = tab.id === 'dashboard' ? '/admin' : `/admin/${tab.id}`
                return (
                  <a
                    key={tab.id}
                    href={href}
                    onClick={(e) => {
                      e.preventDefault()
                      navigateToTab(tab.id)
                      setMobileNavOpen(false)
                    }}
                    className={`flex items-center gap-2 rounded-lg p-2 text-xs font-medium ${
                      activeTab === tab.id ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-paper-deep'
                    }`}
                  >
                    <span>{tab.icon}</span>
                    <span className="truncate">{tab.label}</span>
                  </a>
                )
              })}
            </div>
          </div>
        )}

        {/* Tab Content View */}
        <main className={`flex-1 overflow-y-auto p-4 sm:p-8 ${activeTab === 'resume-builder' ? 'max-w-none w-full' : 'max-w-5xl'}`}>
          {activeTab === 'dashboard' && (
            <DashboardTab siteData={siteData} onNavigateTab={(t) => navigateToTab(t as TabKey)} />
          )}
          {activeTab === 'resume-builder' && (
            <ResumeBuilderTab siteData={siteData} token={token} />
          )}
          {activeTab === 'header' && (
            <HeaderNavTab siteData={siteData} token={token} onDataUpdated={refresh} />
          )}
          {activeTab === 'profile' && (
            <ProfileHeroTab siteData={siteData} token={token} onDataUpdated={refresh} />
          )}
          {activeTab === 'experience' && (
            <ExperienceTab siteData={siteData} token={token} onDataUpdated={refresh} />
          )}
          {activeTab === 'projects' && (
            <ProjectsTab siteData={siteData} token={token} onDataUpdated={refresh} />
          )}
          {activeTab === 'skills' && (
            <SkillsTab siteData={siteData} token={token} onDataUpdated={refresh} />
          )}
          {activeTab === 'certs-edu' && (
            <CertsEduTab siteData={siteData} token={token} onDataUpdated={refresh} />
          )}
          {activeTab === 'studio' && (
            <StudioTab siteData={siteData} token={token} onDataUpdated={refresh} />
          )}
          {activeTab === 'contact' && (
            <ContactTab siteData={siteData} token={token} onDataUpdated={refresh} />
          )}
          {activeTab === 'footer' && (
            <FooterTab siteData={siteData} token={token} onDataUpdated={refresh} />
          )}
          {activeTab === 'backup-restore' && (
            <BackupRestoreTab siteData={siteData} token={token} onDataUpdated={refresh} />
          )}
          {activeTab === 'settings' && (
            <SettingsTab
              token={token}
              onDataUpdated={refresh}
              onNavigateTab={(t) => navigateToTab(t as TabKey)}
            />
          )}
        </main>
      </div>
    </div>
  )
}
