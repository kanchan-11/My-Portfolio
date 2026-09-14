import { useState } from 'react'
import type { FormEvent } from 'react'
import type { SiteData, FooterSettings } from '../../../types/content'

interface FooterTabProps {
  siteData: SiteData
  token: string
  onDataUpdated: () => void
}

export default function FooterTab({ siteData, token, onDataUpdated }: FooterTabProps) {
  const [formData, setFormData] = useState<FooterSettings>({
    ...siteData.footer,
  })
  const [saved, setSaved] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/admin/footer', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error('Failed to update footer')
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
            <h2 className="display-lg text-xl">Footer Configuration</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Customize copyright notice and location details shown at the bottom of the page.
            </p>
          </div>
          {saved && (
            <span className="rounded-full bg-green-500/10 px-3 py-1 font-mono text-xs text-green-700">
              ✓ Saved to SQLite
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
              Copyright Format
            </label>
            <input
              type="text"
              required
              value={formData.copyright}
              onChange={(e) => setFormData({ ...formData, copyright: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
            />
            <p className="mt-1 font-mono text-xs text-ink-faint">
              Tip: Use <code className="text-vermillion">{'{year}'}</code> as a placeholder to automatically insert the current year.
            </p>
          </div>

          <div>
            <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
              Location Text
            </label>
            <input
              type="text"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
            />
          </div>

          <button type="submit" className="btn btn-solid text-xs uppercase tracking-wider">
            Save Footer Settings
          </button>
        </form>
      </div>
    </div>
  )
}
