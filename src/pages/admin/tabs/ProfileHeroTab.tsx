import { useState, useEffect } from 'react'
import type { FormEvent, ChangeEvent } from 'react'
import type { SiteData, ProfileSettings } from '../../../types/content'

interface ProfileHeroTabProps {
  siteData: SiteData
  token: string
  onDataUpdated: () => void
}

export default function ProfileHeroTab({ siteData, token, onDataUpdated }: ProfileHeroTabProps) {
  const [formData, setFormData] = useState<ProfileSettings>({
    ...siteData.profile,
  })
  const [saved, setSaved] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    setFormData({ ...siteData.profile })
  }, [siteData.profile])

  const handleTextChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const uploadData = new FormData()
    uploadData.append('file', file)

    try {
      setUploading(true)
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: uploadData,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed')

      setFormData((prev) => ({
        ...prev,
        resume: data.url,
        heroCta2Href: data.url,
      }))
      alert(`File uploaded successfully: ${data.url}`)
    } catch (err: any) {
      alert(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error('Failed to update profile')
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
      onDataUpdated()
    } catch (err: any) {
      alert(err.message)
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="display-lg text-xl">Hero Section & Core Profile</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Primary headline, role description, tagline, bio, and resume download.
            </p>
          </div>
          {saved && (
            <span className="rounded-full bg-green-500/10 px-3 py-1 font-mono text-xs text-green-700">
              ✓ Saved to SQLite
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleTextChange}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                Professional Role / Title
              </label>
              <input
                type="text"
                name="role"
                required
                value={formData.role}
                onChange={handleTextChange}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                Location
              </label>
              <input
                type="text"
                name="location"
                required
                value={formData.location}
                onChange={handleTextChange}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                Website URL
              </label>
              <input
                type="text"
                name="site"
                value={formData.site}
                onChange={handleTextChange}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleTextChange}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                Phone Number
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleTextChange}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
              Tagline (Hero Subtitle)
            </label>
            <textarea
              name="tagline"
              rows={2}
              value={formData.tagline}
              onChange={handleTextChange}
              className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
              Full Introduction / Biography
            </label>
            <textarea
              name="intro"
              rows={4}
              value={formData.intro}
              onChange={handleTextChange}
              className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
            />
          </div>

          {/* Hero Action Buttons */}
          <div className="rounded-xl border border-paper-edge/70 bg-paper-deep/30 p-5 space-y-4">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
              Hero Call-to-Action Buttons
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-xs text-ink-soft">Button 1 Label</label>
                <input
                  type="text"
                  name="heroCta1Label"
                  value={formData.heroCta1Label}
                  onChange={handleTextChange}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-ink-soft">Button 1 Target</label>
                <input
                  type="text"
                  name="heroCta1Href"
                  value={formData.heroCta1Href}
                  onChange={handleTextChange}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-xs text-ink-soft">Button 2 Label (Résumé)</label>
                <input
                  type="text"
                  name="heroCta2Label"
                  value={formData.heroCta2Label}
                  onChange={handleTextChange}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-ink-soft">Button 2 URL</label>
                <input
                  type="text"
                  name="heroCta2Href"
                  value={formData.heroCta2Href}
                  onChange={handleTextChange}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            {/* Resume upload helper */}
            <div className="mt-4 border-t border-paper-edge/60 pt-4">
              <label className="block font-mono text-xs text-ink-soft">
                Or Upload New Résumé PDF:
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileUpload}
                disabled={uploading}
                className="mt-1.5 block text-xs text-ink-soft file:mr-4 file:rounded-full file:border-0 file:bg-paper-deep file:px-4 file:py-2 file:text-xs file:font-mono file:text-ink hover:file:bg-paper-edge"
              />
              {uploading && <p className="mt-1 font-mono text-xs text-vermillion">Uploading file...</p>}
            </div>
          </div>

          <button type="submit" className="btn btn-solid text-xs uppercase tracking-wider">
            Save Profile & Hero
          </button>
        </form>
      </div>
    </div>
  )
}
