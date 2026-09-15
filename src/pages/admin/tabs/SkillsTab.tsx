import { useState, useEffect } from 'react'
import type { FormEvent } from 'react'
import type { SiteData, SkillGroupItem } from '../../../types/content'

interface SkillsTabProps {
  siteData: SiteData
  token: string
  onDataUpdated: () => void
}

export default function SkillsTab({ siteData, token, onDataUpdated }: SkillsTabProps) {
  const [skillGroups, setSkillGroups] = useState<SkillGroupItem[]>(siteData.skillGroups)
  const [editingGroup, setEditingGroup] = useState<SkillGroupItem | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newItemsString, setNewItemsString] = useState('')
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => {
    setSkillGroups(siteData.skillGroups)
  }, [siteData.skillGroups])

  const showNotification = (text: string) => {
    setMsg(text)
    setTimeout(() => setMsg(null), 3000)
  }

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    const items = newItemsString
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0)

    try {
      const res = await fetch('/api/admin/skill-groups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: newTitle, items }),
      })
      if (!res.ok) throw new Error('Failed to create skill group')
      setIsAdding(false)
      setNewTitle('')
      setNewItemsString('')
      onDataUpdated()
      showNotification('Skill group created')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingGroup) return
    try {
      const res = await fetch(`/api/admin/skill-groups/${editingGroup.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editingGroup),
      })
      if (!res.ok) throw new Error('Failed to update skill group')
      setEditingGroup(null)
      onDataUpdated()
      showNotification('Skill group updated')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this skill group?')) return
    try {
      const res = await fetch(`/api/admin/skill-groups/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to delete skill group')
      onDataUpdated()
      showNotification('Skill group deleted')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= skillGroups.length) return

    const reordered = [...skillGroups]
    const [moved] = reordered.splice(index, 1)
    reordered.splice(targetIndex, 0, moved)
    setSkillGroups(reordered)

    try {
      await fetch('/api/admin/skill-groups/reorder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ids: reordered.map((g) => g.id) }),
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
            <h2 className="display-lg text-xl">Technical Skills & Toolkit Categories</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Manage skill sets grouped by category (Languages, Frameworks, Cloud, Foundations, etc.)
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
              + Add Skill Group
            </button>
          </div>
        </div>

        {/* Add Group Form */}
        {isAdding && (
          <form onSubmit={handleCreate} className="mt-6 rounded-xl border border-vermillion/40 bg-paper-deep/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-vermillion">
                Add New Skill Group
              </h3>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="font-mono text-xs text-ink-soft hover:text-ink"
              >
                ✕ Cancel
              </button>
            </div>

            <div>
              <label className="block font-mono text-xs text-ink-soft uppercase">Group Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Languages or Databases"
                className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-ink-soft uppercase">Skills (comma separated)</label>
              <input
                type="text"
                required
                value={newItemsString}
                onChange={(e) => setNewItemsString(e.target.value)}
                placeholder="Java, Python, C#, TypeScript, SQL"
                className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn btn-solid text-xs">
                Create Group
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

        {/* Edit Group Form */}
        {editingGroup && (
          <form onSubmit={handleUpdate} className="mt-6 rounded-xl border border-vermillion/40 bg-paper-deep/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-vermillion">
                Edit Skill Group: {editingGroup.title}
              </h3>
              <button
                type="button"
                onClick={() => setEditingGroup(null)}
                className="font-mono text-xs text-ink-soft hover:text-ink"
              >
                ✕ Cancel
              </button>
            </div>

            <div>
              <label className="block font-mono text-xs text-ink-soft uppercase">Group Title</label>
              <input
                type="text"
                required
                value={editingGroup.title}
                onChange={(e) => setEditingGroup({ ...editingGroup, title: e.target.value })}
                className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-ink-soft uppercase">Skills (comma separated)</label>
              <input
                type="text"
                value={editingGroup.items.join(', ')}
                onChange={(e) =>
                  setEditingGroup({
                    ...editingGroup,
                    items: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
                className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn btn-solid text-xs">
                Update Group
              </button>
              <button
                type="button"
                onClick={() => setEditingGroup(null)}
                className="btn btn-outline text-xs"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Groups Grid */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {siteData.skillGroups.map((group, idx) => (
            <div
              key={group.id}
              className="rounded-xl border border-paper-edge bg-paper-deep/20 p-5 transition-colors hover:border-paper-edge"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-mono text-sm font-semibold tracking-wider text-vermillion uppercase">
                  {group.title}
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, 'up')}
                    className="rounded px-1.5 py-0.5 font-mono text-xs text-ink-soft hover:bg-paper-deep disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={idx === siteData.skillGroups.length - 1}
                    onClick={() => handleMove(idx, 'down')}
                    className="rounded px-1.5 py-0.5 font-mono text-xs text-ink-soft hover:bg-paper-deep disabled:opacity-30"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingGroup(group)}
                    className="rounded border border-paper-edge px-2 py-0.5 font-mono text-xs text-ink hover:text-vermillion"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(group.id)}
                    className="rounded border border-red-500/20 px-2 py-0.5 font-mono text-xs text-red-600 hover:bg-red-50"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="rounded border border-paper-edge/80 bg-paper px-2.5 py-1 text-xs text-ink-soft"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
