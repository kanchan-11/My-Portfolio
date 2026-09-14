import { useState } from 'react'
import type { FormEvent } from 'react'
import type { SiteData, ExperienceItem } from '../../../types/content'

interface ExperienceTabProps {
  siteData: SiteData
  token: string
  onDataUpdated: () => void
}

export default function ExperienceTab({ siteData, token, onDataUpdated }: ExperienceTabProps) {
  const [experiences, setExperiences] = useState<ExperienceItem[]>(siteData.experiences)
  const [editingExp, setEditingExp] = useState<ExperienceItem | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [newExp, setNewExp] = useState<Omit<ExperienceItem, 'id' | 'order_index'>>({
    company: '',
    role: '',
    period: '',
    place: '',
    points: [''],
  })
  const [msg, setMsg] = useState<string | null>(null)

  const showNotification = (text: string) => {
    setMsg(text)
    setTimeout(() => setMsg(null), 3000)
  }

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/admin/experiences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...newExp,
          points: newExp.points.filter((p) => p.trim().length > 0),
        }),
      })
      if (!res.ok) throw new Error('Failed to create experience record')
      setIsAdding(false)
      setNewExp({ company: '', role: '', period: '', place: '', points: [''] })
      onDataUpdated()
      showNotification('Experience added successfully')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingExp) return
    try {
      const res = await fetch(`/api/admin/experiences/${editingExp.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...editingExp,
          points: editingExp.points.filter((p) => p.trim().length > 0),
        }),
      })
      if (!res.ok) throw new Error('Failed to update experience')
      setEditingExp(null)
      onDataUpdated()
      showNotification('Experience updated successfully')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this experience?')) return
    try {
      const res = await fetch(`/api/admin/experiences/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to delete experience')
      onDataUpdated()
      showNotification('Experience deleted')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= experiences.length) return

    const reordered = [...experiences]
    const [moved] = reordered.splice(index, 1)
    reordered.splice(targetIndex, 0, moved)
    setExperiences(reordered)

    try {
      await fetch('/api/admin/experiences/reorder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ids: reordered.map((e) => e.id) }),
      })
      onDataUpdated()
    } catch (err: any) {
      alert(err.message)
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="display-lg text-xl">Work Experience & Timeline</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Manage positions, companies, roles, and bullet points displayed on the spine timeline.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {msg && (
              <span className="rounded-full bg-green-500/10 px-3 py-1 font-mono text-xs text-green-700">
                {msg}
              </span>
            )}
            <button
              onClick={() => setIsAdding(true)}
              className="btn btn-solid text-xs uppercase tracking-wider"
            >
              + Add Experience
            </button>
          </div>
        </div>

        {/* Add Experience Modal / Form */}
        {isAdding && (
          <form onSubmit={handleCreate} className="mt-6 rounded-xl border border-vermillion/40 bg-paper-deep/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-vermillion">
                Add New Experience
              </h3>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="font-mono text-xs text-ink-soft hover:text-ink"
              >
                ✕ Cancel
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">Company Name</label>
                <input
                  type="text"
                  required
                  value={newExp.company}
                  onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                  placeholder="e.g. Adrosonic IT Consultancy"
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">Role / Title</label>
                <input
                  type="text"
                  required
                  value={newExp.role}
                  onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                  placeholder="e.g. Software Engineer — Backend"
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">Period / Dates</label>
                <input
                  type="text"
                  required
                  value={newExp.period}
                  onChange={(e) => setNewExp({ ...newExp, period: e.target.value })}
                  placeholder="e.g. Jul 2024 — Present"
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">Location</label>
                <input
                  type="text"
                  required
                  value={newExp.place}
                  onChange={(e) => setNewExp({ ...newExp, place: e.target.value })}
                  placeholder="e.g. Lucknow / Remote"
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs text-ink-soft uppercase">Key Responsibilities / Points</label>
              {newExp.points.map((pt, i) => (
                <div key={i} className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={pt}
                    onChange={(e) => {
                      const updated = [...newExp.points]
                      updated[i] = e.target.value
                      setNewExp({ ...newExp, points: updated })
                    }}
                    placeholder={`Bullet point #${i + 1}`}
                    className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const updated = newExp.points.filter((_, idx) => idx !== i)
                      setNewExp({ ...newExp, points: updated.length ? updated : [''] })
                    }}
                    className="rounded border border-paper-edge px-2 text-xs text-red-600 hover:bg-red-50"
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setNewExp({ ...newExp, points: [...newExp.points, ''] })}
                className="mt-2 font-mono text-xs text-vermillion hover:underline"
              >
                + Add Another Point
              </button>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn btn-solid text-xs">
                Save Experience
              </button>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="btn btn-outline text-xs"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Edit Experience Modal / Form */}
        {editingExp && (
          <form onSubmit={handleUpdate} className="mt-6 rounded-xl border border-vermillion/40 bg-paper-deep/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-vermillion">
                Edit Experience: {editingExp.company}
              </h3>
              <button
                type="button"
                onClick={() => setEditingExp(null)}
                className="font-mono text-xs text-ink-soft hover:text-ink"
              >
                ✕ Cancel
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">Company Name</label>
                <input
                  type="text"
                  required
                  value={editingExp.company}
                  onChange={(e) => setEditingExp({ ...editingExp, company: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">Role / Title</label>
                <input
                  type="text"
                  required
                  value={editingExp.role}
                  onChange={(e) => setEditingExp({ ...editingExp, role: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">Period / Dates</label>
                <input
                  type="text"
                  required
                  value={editingExp.period}
                  onChange={(e) => setEditingExp({ ...editingExp, period: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">Location</label>
                <input
                  type="text"
                  required
                  value={editingExp.place}
                  onChange={(e) => setEditingExp({ ...editingExp, place: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs text-ink-soft uppercase">Key Responsibilities / Points</label>
              {editingExp.points.map((pt, i) => (
                <div key={i} className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={pt}
                    onChange={(e) => {
                      const updated = [...editingExp.points]
                      updated[i] = e.target.value
                      setEditingExp({ ...editingExp, points: updated })
                    }}
                    className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const updated = editingExp.points.filter((_, idx) => idx !== i)
                      setEditingExp({ ...editingExp, points: updated.length ? updated : [''] })
                    }}
                    className="rounded border border-paper-edge px-2 text-xs text-red-600 hover:bg-red-50"
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setEditingExp({ ...editingExp, points: [...editingExp.points, ''] })}
                className="mt-2 font-mono text-xs text-vermillion hover:underline"
              >
                + Add Another Point
              </button>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn btn-solid text-xs">
                Update Experience
              </button>
              <button
                type="button"
                onClick={() => setEditingExp(null)}
                className="btn btn-outline text-xs"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Experience Cards List */}
        <div className="mt-6 space-y-4">
          {siteData.experiences.map((exp, idx) => (
            <div
              key={exp.id}
              className="rounded-xl border border-paper-edge bg-paper-deep/20 p-5 transition-colors hover:border-paper-edge"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-vermillion font-bold">#{idx + 1}</span>
                    <h3 className="display-lg text-lg font-semibold">{exp.company}</h3>
                    <span className="rounded bg-paper-deep px-2 py-0.5 font-mono text-xs text-ink-faint">
                      {exp.period}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-vermillion">
                    {exp.role} · {exp.place}
                  </p>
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
                    disabled={idx === siteData.experiences.length - 1}
                    onClick={() => handleMove(idx, 'down')}
                    className="rounded px-2 py-1 font-mono text-xs text-ink-soft hover:bg-paper-deep disabled:opacity-30"
                    title="Move Down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingExp(exp)}
                    className="rounded border border-paper-edge px-3 py-1 font-mono text-xs text-ink hover:border-vermillion hover:text-vermillion"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(exp.id)}
                    className="rounded border border-red-500/20 px-3 py-1 font-mono text-xs text-red-600 hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <ul className="mt-4 space-y-1.5 border-t border-paper-edge/50 pt-3 text-xs text-ink-soft">
                {exp.points.map((pt, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-vermillion">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
