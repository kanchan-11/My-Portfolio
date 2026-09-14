import { useState } from 'react'
import type { FormEvent, ChangeEvent } from 'react'
import type { SiteData, StudioSettings } from '../../../types/content'

interface StudioTabProps {
  siteData: SiteData
  token: string
  onDataUpdated: () => void
}

export default function StudioTab({ siteData, token, onDataUpdated }: StudioTabProps) {
  const [formData, setFormData] = useState<StudioSettings>({
    ...siteData.studio,
  })
  const [saved, setSaved] = useState(false)
  const [uploading, setUploading] = useState(false)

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

      setFormData((prev) => ({ ...prev, photoUrl: data.url }))
      alert('Photo uploaded successfully')
    } catch (err: any) {
      alert(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/admin/studio', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          paragraphs: formData.paragraphs.filter((p) => p.trim().length > 0),
        }),
      })
      if (!res.ok) throw new Error('Failed to update studio section')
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
            <h2 className="display-lg text-xl">Studio & Art Section</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Mandala sketchbook photo, title, caption, and personal philosophy story paragraphs.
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
                Section Eyebrow
              </label>
              <input
                type="text"
                required
                value={formData.eyebrow}
                onChange={(e) => setFormData({ ...formData, eyebrow: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                Section Headline
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-paper-edge/70 bg-paper-deep/30 p-5 space-y-4">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
              Studio Artwork Image
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-xs text-ink-soft">Photo URL</label>
                <input
                  type="text"
                  required
                  value={formData.photoUrl}
                  onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-ink-soft">Caption</label>
                <input
                  type="text"
                  value={formData.photoCaption}
                  onChange={(e) => setFormData({ ...formData, photoCaption: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs text-ink-soft">Image Alt Text</label>
              <input
                type="text"
                value={formData.photoAlt}
                onChange={(e) => setFormData({ ...formData, photoAlt: e.target.value })}
                className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
            </div>

            {/* Photo Upload & Preview */}
            <div className="flex flex-wrap items-center gap-6 border-t border-paper-edge/60 pt-4">
              <div>
                <label className="block font-mono text-xs text-ink-soft">Upload New Image File:</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="mt-1.5 block text-xs text-ink-soft file:mr-4 file:rounded-full file:border-0 file:bg-paper-deep file:px-4 file:py-2 file:text-xs file:font-mono file:text-ink hover:file:bg-paper-edge"
                />
                {uploading && <p className="mt-1 font-mono text-xs text-vermillion">Uploading...</p>}
              </div>

              {formData.photoUrl && (
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-ink-faint">Current Image:</span>
                  <img
                    src={formData.photoUrl}
                    alt="Preview"
                    className="h-16 w-12 rounded object-cover border border-paper-edge shadow-sm"
                  />
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
                Story Paragraphs
              </label>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, paragraphs: [...formData.paragraphs, ''] })}
                className="font-mono text-xs text-vermillion hover:underline"
              >
                + Add Paragraph
              </button>
            </div>

            <div className="space-y-3">
              {formData.paragraphs.map((p, idx) => (
                <div key={idx} className="flex gap-2">
                  <textarea
                    rows={3}
                    value={p}
                    onChange={(e) => {
                      const updated = [...formData.paragraphs]
                      updated[idx] = e.target.value
                      setFormData({ ...formData, paragraphs: updated })
                    }}
                    placeholder={`Paragraph #${idx + 1}`}
                    className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const updated = formData.paragraphs.filter((_, i) => i !== idx)
                      setFormData({ ...formData, paragraphs: updated.length ? updated : [''] })
                    }}
                    className="rounded border border-paper-edge px-2.5 text-xs text-red-600 hover:bg-red-50"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-solid text-xs uppercase tracking-wider">
            Save Studio Settings
          </button>
        </form>
      </div>
    </div>
  )
}
