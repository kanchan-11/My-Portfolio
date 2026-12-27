import type { SiteData } from '../../../types/content'

interface DashboardTabProps {
  siteData: SiteData
  onNavigateTab: (tab: string) => void
}

export default function DashboardTab({ siteData, onNavigateTab }: DashboardTabProps) {
  const stats = [
    { label: 'Work Experiences', count: siteData.experiences.length, tab: 'experience' },
    { label: 'Featured Projects', count: siteData.projects.length, tab: 'projects' },
    { label: 'Skill Categories', count: siteData.skillGroups.length, tab: 'skills' },
    { label: 'Certifications', count: siteData.certifications.length, tab: 'certs-edu' },
    { label: 'Education Records', count: siteData.education.length, tab: 'certs-edu' },
    { label: 'Navigation Links', count: siteData.navLinks.length, tab: 'header' },
  ]

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="display-lg text-2xl">Welcome back, Administrator</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Portfolio Content Management System · All content is synchronized with local SQLite DB.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-3.5 py-1 font-mono text-xs text-green-700">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            SQLite Database Connected
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            onClick={() => onNavigateTab(stat.tab)}
            className="group cursor-pointer rounded-xl border border-paper-edge bg-paper p-5 transition-all hover:border-vermillion/50 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs tracking-wider text-ink-faint uppercase">
                {stat.label}
              </span>
              <span className="font-mono text-xs text-vermillion opacity-0 transition-opacity group-hover:opacity-100">
                Manage →
              </span>
            </div>
            <p className="mt-3 display-lg text-3xl font-semibold text-ink group-hover:text-vermillion transition-colors">
              {stat.count}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-paper-edge bg-paper p-6">
          <h3 className="font-mono text-xs tracking-wider text-vermillion uppercase">
            Quick Actions
          </h3>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <button
              onClick={() => onNavigateTab('profile')}
              className="flex items-center justify-between rounded-lg border border-paper-edge/70 p-3 text-left text-sm text-ink transition-colors hover:border-vermillion hover:bg-paper-deep"
            >
              <span>Edit Hero & Bio</span>
              <span className="text-xs text-ink-faint">→</span>
            </button>
            <button
              onClick={() => onNavigateTab('projects')}
              className="flex items-center justify-between rounded-lg border border-paper-edge/70 p-3 text-left text-sm text-ink transition-colors hover:border-vermillion hover:bg-paper-deep"
            >
              <span>Manage Projects</span>
              <span className="text-xs text-ink-faint">→</span>
            </button>
            <button
              onClick={() => onNavigateTab('experience')}
              className="flex items-center justify-between rounded-lg border border-paper-edge/70 p-3 text-left text-sm text-ink transition-colors hover:border-vermillion hover:bg-paper-deep"
            >
              <span>Update Experience</span>
              <span className="text-xs text-ink-faint">→</span>
            </button>
            <button
              onClick={() => onNavigateTab('studio')}
              className="flex items-center justify-between rounded-lg border border-paper-edge/70 p-3 text-left text-sm text-ink transition-colors hover:border-vermillion hover:bg-paper-deep"
            >
              <span>Update Studio & Art</span>
              <span className="text-xs text-ink-faint">→</span>
            </button>
            <button
              onClick={() => onNavigateTab('resume-builder')}
              className="flex items-center justify-between rounded-lg border border-vermillion/40 bg-vermillion/5 p-3 text-left text-sm font-medium text-vermillion transition-colors hover:border-vermillion hover:bg-vermillion/10 sm:col-span-2"
            >
              <span className="flex items-center gap-2">
                <span>📄</span>
                <span>Open AI Resume Builder & Minting Vault</span>
              </span>
              <span className="text-xs">→</span>
            </button>
            <button
              onClick={() => onNavigateTab('backup-restore')}
              className="flex items-center justify-between rounded-lg border border-paper-edge/70 p-3 text-left text-sm text-ink transition-colors hover:border-vermillion hover:bg-paper-deep sm:col-span-2"
            >
              <span className="flex items-center gap-2">
                <span>💾</span>
                <span>Backup & Restore (ZIP Export)</span>
              </span>
              <span className="text-xs">→</span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-paper-edge bg-paper p-6">
          <h3 className="font-mono text-xs tracking-wider text-vermillion uppercase">
            Site Info & Seed Status
          </h3>
          <dl className="mt-4 space-y-3 font-mono text-xs text-ink-soft">
            <div className="flex justify-between border-b border-paper-edge pb-2">
              <dt className="text-ink-faint">Database Engine:</dt>
              <dd className="text-ink font-medium">SQLite 3 (Node.js Native DatabaseSync)</dd>
            </div>
            <div className="flex justify-between border-b border-paper-edge pb-2">
              <dt className="text-ink-faint">Storage File:</dt>
              <dd className="text-ink font-medium">server/data/portfolio.db</dd>
            </div>
            <div className="flex justify-between border-b border-paper-edge pb-2">
              <dt className="text-ink-faint">Dynamic Routing:</dt>
              <dd className="text-ink font-medium">Single-page hash routing with live state</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-faint">Current Profile:</dt>
              <dd className="text-ink font-medium">{siteData.profile.name}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}
