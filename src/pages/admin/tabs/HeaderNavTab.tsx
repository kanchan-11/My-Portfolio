import { useState } from 'react'
import type { FormEvent } from 'react'
import type { SiteData, NavLink } from '../../../types/content'

interface HeaderNavTabProps {
  siteData: SiteData
  token: string
  onDataUpdated: () => void
}

export default function HeaderNavTab({ siteData, token, onDataUpdated }: HeaderNavTabProps) {
  // Header state
  const [brandFirst, setBrandFirst] = useState(siteData.header.brandFirst)
  const [brandLast, setBrandLast] = useState(siteData.header.brandLast)
  const [ctaLabel, setCtaLabel] = useState(siteData.header.ctaLabel)
  const [ctaHref, setCtaHref] = useState(siteData.header.ctaHref)
  const [showCta, setShowCta] = useState(siteData.header.showCta)
  const [headerSaved, setHeaderSaved] = useState(false)

  // Nav links state
  const [navLinks, setNavLinks] = useState<NavLink[]>(siteData.navLinks)
  const [newLabel, setNewLabel] = useState('')
  const [newHref, setNewHref] = useState('')
  const [editingLink, setEditingLink] = useState<NavLink | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const handleSaveHeader = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/admin/header', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ brandFirst, brandLast, ctaLabel, ctaHref, showCta }),
      })
      if (!res.ok) throw new Error('Failed to update header')
      setHeaderSaved(true)
      setTimeout(() => setHeaderSaved(false), 3000)
      onDataUpdated()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleAddLink = async (e: FormEvent) => {
    e.preventDefault()
    if (!newLabel || !newHref) return
    try {
      const res = await fetch('/api/admin/nav-links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ label: newLabel, href: newHref }),
      })
      if (!res.ok) throw new Error('Failed to add nav link')
      setNewLabel('')
      setNewHref('')
      onDataUpdated()
      setMsg('Navigation link added')
      setTimeout(() => setMsg(null), 3000)
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleUpdateLink = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingLink) return
    try {
      const res = await fetch(`/api/admin/nav-links/${editingLink.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editingLink),
      })
      if (!res.ok) throw new Error('Failed to update nav link')
      setEditingLink(null)
      onDataUpdated()
      setMsg('Navigation link updated')
      setTimeout(() => setMsg(null), 3000)
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleDeleteLink = async (id: string) => {
    if (!confirm('Are you sure you want to delete this link?')) return
    try {
      const res = await fetch(`/api/admin/nav-links/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to delete nav link')
      onDataUpdated()
      setMsg('Navigation link deleted')
      setTimeout(() => setMsg(null), 3000)
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= navLinks.length) return

    const reordered = [...navLinks]
    const [moved] = reordered.splice(index, 1)
    reordered.splice(targetIndex, 0, moved)
    setNavLinks(reordered)

    try {
      await fetch('/api/admin/nav-links/reorder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ids: reordered.map((l) => l.id) }),
      })
      onDataUpdated()
    } catch (err: any) {
      alert(err.message)
    }
  }

  return (
    <div className="space-y-10">
      {/* Header Settings */}
      <div className="rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="display-lg text-xl">Header & Brand Configuration</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Customize the logo text, accent highlight, and call-to-action button.
            </p>
          </div>
          {headerSaved && (
            <span className="rounded-full bg-green-500/10 px-3 py-1 font-mono text-xs text-green-700">
              ✓ Saved to SQLite
            </span>
          )}
        </div>

        <form onSubmit={handleSaveHeader} className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                First Name / Brand Text
              </label>
              <input
                type="text"
                required
                value={brandFirst}
                onChange={(e) => setBrandFirst(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                Last Name / Accent Text
              </label>
              <input
                type="text"
                required
                value={brandLast}
                onChange={(e) => setBrandLast(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-paper-edge/70 bg-paper-deep/30 p-5 space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="showCta"
                checked={showCta}
                onChange={(e) => setShowCta(e.target.checked)}
                className="h-4 w-4 rounded accent-vermillion"
              />
              <label htmlFor="showCta" className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                Enable Route Button (e.g. Draw Studio)
              </label>
            </div>

            {showCta && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                    Button Label
                  </label>
                  <input
                    type="text"
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    placeholder="Draw"
                    className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                    Button Link (e.g. #/draw)
                  </label>
                  <input
                    type="text"
                    value={ctaHref}
                    onChange={(e) => setCtaHref(e.target.value)}
                    placeholder="#/draw"
                    className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-solid text-xs uppercase tracking-wider">
            Save Header Settings
          </button>
        </form>
      </div>

      {/* Navigation Links Management */}
      <div className="rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="display-lg text-xl">Navigation Menu Links</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Manage items appearing in the top navigation bar.
            </p>
          </div>
          {msg && (
            <span className="rounded-full bg-green-500/10 px-3 py-1 font-mono text-xs text-green-700">
              {msg}
            </span>
          )}
        </div>

        {/* Existing Links List */}
        <div className="space-y-3">
          {siteData.navLinks.map((link, idx) => (
            <div
              key={link.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-paper-edge/70 bg-paper-deep/20 p-3.5 transition-colors hover:border-paper-edge"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded bg-paper-edge/40 font-mono text-xs text-ink-faint">
                  {idx + 1}
                </span>
                <div>
                  <span className="font-medium text-ink">{link.label}</span>
                  <span className="ml-3 font-mono text-xs text-ink-soft">{link.href}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, 'up')}
                  className="rounded px-2 py-1 font-mono text-xs text-ink-soft hover:bg-paper-deep disabled:opacity-30"
                  title="Move Up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={idx === siteData.navLinks.length - 1}
                  onClick={() => handleMove(idx, 'down')}
                  className="rounded px-2 py-1 font-mono text-xs text-ink-soft hover:bg-paper-deep disabled:opacity-30"
                  title="Move Down"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => setEditingLink(link)}
                  className="rounded border border-paper-edge px-2.5 py-1 font-mono text-xs text-ink transition-colors hover:border-vermillion hover:text-vermillion"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteLink(link.id)}
                  className="rounded border border-red-500/20 px-2.5 py-1 font-mono text-xs text-red-600 transition-colors hover:bg-red-500/10"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Edit Modal / Inline Form */}
        {editingLink && (
          <form onSubmit={handleUpdateLink} className="mt-6 rounded-xl border border-vermillion/40 bg-paper-deep/50 p-4">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-vermillion">
              Edit Navigation Link
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={editingLink.label}
                onChange={(e) => setEditingLink({ ...editingLink, label: e.target.value })}
                className="rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                required
                value={editingLink.href}
                onChange={(e) => setEditingLink({ ...editingLink, href: e.target.value })}
                className="rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
            </div>
            <div className="mt-3 flex gap-2">
              <button type="submit" className="btn btn-solid py-1 px-3 text-xs">
                Update Link
              </button>
              <button
                type="button"
                onClick={() => setEditingLink(null)}
                className="btn btn-outline py-1 px-3 text-xs"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Add New Link */}
        <form onSubmit={handleAddLink} className="mt-8 border-t border-paper-edge pt-6">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-soft">
            + Add New Navigation Link
          </h3>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <input
                type="text"
                required
                placeholder="Link Label (e.g. Blog)"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>
            <div>
              <input
                type="text"
                required
                placeholder="Target URL / Anchor (e.g. #blog or https://...)"
                value={newHref}
                onChange={(e) => setNewHref(e.target.value)}
                className="w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>
          </div>
          <button type="submit" className="mt-4 btn btn-outline text-xs uppercase tracking-wider">
            Add Link
          </button>
        </form>
      </div>
    </div>
  )
}
