import { useState } from 'react'
import type { FormEvent } from 'react'
import type { SiteData, ContactSettings, SocialLink } from '../../../types/content'

interface ContactTabProps {
  siteData: SiteData
  token: string
  onDataUpdated: () => void
}

export default function ContactTab({ siteData, token, onDataUpdated }: ContactTabProps) {
  // Contact info state
  const [formData, setFormData] = useState<ContactSettings>({
    ...siteData.contact,
  })
  const [saved, setSaved] = useState(false)

  // Social links state
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(siteData.socialLinks)
  const [editingSocial, setEditingSocial] = useState<SocialLink | null>(null)
  const [isAddingSocial, setIsAddingSocial] = useState(false)
  const [newSocial, setNewSocial] = useState({ label: '', href: '' })
  const [msg, setMsg] = useState<string | null>(null)

  const showNotification = (text: string) => {
    setMsg(text)
    setTimeout(() => setMsg(null), 3000)
  }

  const handleSaveContact = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/admin/contact', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error('Failed to update contact section')
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
      onDataUpdated()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleAddSocial = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/admin/social-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newSocial),
      })
      if (!res.ok) throw new Error('Failed to add social link')
      setIsAddingSocial(false)
      setNewSocial({ label: '', href: '' })
      onDataUpdated()
      showNotification('Social link added')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleUpdateSocial = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingSocial) return
    try {
      const res = await fetch(`/api/admin/social-links/${editingSocial.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(editingSocial),
      })
      if (!res.ok) throw new Error('Failed to update social link')
      setEditingSocial(null)
      onDataUpdated()
      showNotification('Social link updated')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleDeleteSocial = async (id: string) => {
    if (!confirm('Delete this social link?')) return
    try {
      const res = await fetch(`/api/admin/social-links/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to delete social link')
      onDataUpdated()
      showNotification('Social link deleted')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleMoveSocial = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= socialLinks.length) return

    const reordered = [...socialLinks]
    const [moved] = reordered.splice(index, 1)
    reordered.splice(targetIndex, 0, moved)
    setSocialLinks(reordered)

    try {
      await fetch('/api/admin/social-links/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ids: reordered.map((s) => s.id) }),
      })
      onDataUpdated()
    } catch (err: any) {
      alert(err.message)
    }
  }

  return (
    <div className="space-y-10">
      {/* Contact Section Settings */}
      <div className="rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="display-lg text-xl">Contact Section Copy & Info</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Customize call-to-action headline, direct email, and phone buttons.
            </p>
          </div>
          {saved && (
            <span className="rounded-full bg-green-500/10 px-3 py-1 font-mono text-xs text-green-700">
              ✓ Saved to SQLite
            </span>
          )}
        </div>

        <form onSubmit={handleSaveContact} className="space-y-6">
          <div>
            <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
              Eyebrow Tag
            </label>
            <input
              type="text"
              required
              value={formData.eyebrow}
              onChange={(e) => setFormData({ ...formData, eyebrow: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                Heading Prefix
              </label>
              <input
                type="text"
                required
                value={formData.headingPrefix}
                onChange={(e) => setFormData({ ...formData, headingPrefix: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                Heading Highlight Text (Italic Vermillion)
              </label>
              <input
                type="text"
                required
                value={formData.headingHighlight}
                onChange={(e) => setFormData({ ...formData, headingHighlight: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                Primary Contact Email
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                Primary Phone Number
              </label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-solid text-xs uppercase tracking-wider">
            Save Contact Settings
          </button>
        </form>
      </div>

      {/* Social Links Settings */}
      <div className="rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="display-lg text-xl">Social & Professional Links</h2>
            <p className="mt-1 text-sm text-ink-soft">
              External links shown in the contact section (GitHub, LinkedIn, LeetCode, etc.).
            </p>
          </div>
          <div className="flex items-center gap-3">
            {msg && (
              <span className="rounded-full bg-green-500/10 px-3 py-1 font-mono text-xs text-green-700">
                {msg}
              </span>
            )}
            <button
              onClick={() => setIsAddingSocial(true)}
              className="btn btn-solid text-xs uppercase tracking-wider"
            >
              + Add Social Link
            </button>
          </div>
        </div>

        {/* Add Form */}
        {isAddingSocial && (
          <form onSubmit={handleAddSocial} className="mb-6 rounded-xl border border-vermillion/40 bg-paper-deep/40 p-5 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-vermillion font-semibold">
              New Social Link
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Platform / Label (e.g. Twitter / X)"
                value={newSocial.label}
                onChange={(e) => setNewSocial({ ...newSocial, label: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="URL (e.g. https://... or mailto:...)"
                value={newSocial.href}
                onChange={(e) => setNewSocial({ ...newSocial, href: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn btn-solid text-xs">Save Link</button>
              <button type="button" onClick={() => setIsAddingSocial(false)} className="btn btn-outline text-xs">Cancel</button>
            </div>
          </form>
        )}

        {/* Edit Form */}
        {editingSocial && (
          <form onSubmit={handleUpdateSocial} className="mb-6 rounded-xl border border-vermillion/40 bg-paper-deep/40 p-5 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-vermillion font-semibold">
              Edit Social Link
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={editingSocial.label}
                onChange={(e) => setEditingSocial({ ...editingSocial, label: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                required
                value={editingSocial.href}
                onChange={(e) => setEditingSocial({ ...editingSocial, href: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn btn-solid text-xs">Update Link</button>
              <button type="button" onClick={() => setEditingSocial(null)} className="btn btn-outline text-xs">Cancel</button>
            </div>
          </form>
        )}

        {/* List */}
        <div className="divide-y divide-paper-edge/50">
          {siteData.socialLinks.map((link, idx) => (
            <div key={link.id} className="flex items-center justify-between py-3">
              <div>
                <span className="font-medium text-ink">{link.label}</span>
                <span className="ml-3 font-mono text-xs text-ink-soft">{link.href}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveSocial(idx, 'up')}
                  className="px-1.5 py-0.5 font-mono text-xs text-ink-soft disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={idx === siteData.socialLinks.length - 1}
                  onClick={() => handleMoveSocial(idx, 'down')}
                  className="px-1.5 py-0.5 font-mono text-xs text-ink-soft disabled:opacity-30"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => setEditingSocial(link)}
                  className="rounded border border-paper-edge px-2 py-0.5 font-mono text-xs hover:text-vermillion"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSocial(link.id)}
                  className="rounded border border-red-500/20 px-2 py-0.5 font-mono text-xs text-red-600 hover:bg-red-50"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
