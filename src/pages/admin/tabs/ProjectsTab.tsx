import { useState } from 'react'
import type { FormEvent } from 'react'
import type { SiteData, ProjectItem } from '../../../types/content'

interface ProjectsTabProps {
  siteData: SiteData
  token: string
  onDataUpdated: () => void
}

export default function ProjectsTab({ siteData, token, onDataUpdated }: ProjectsTabProps) {
  const [projects, setProjects] = useState<ProjectItem[]>(siteData.projects)
  const [editingProj, setEditingProj] = useState<ProjectItem | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [newProj, setNewProj] = useState({
    name: '',
    year: new Date().getFullYear().toString(),
    blurb: '',
    stackString: '',
    liveUrl: '',
    githubUrl: '',
  })
  const [msg, setMsg] = useState<string | null>(null)

  const showNotification = (text: string) => {
    setMsg(text)
    setTimeout(() => setMsg(null), 3000)
  }

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    const stack = newProj.stackString
      .split(/[, ]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)

    try {
      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newProj.name,
          year: newProj.year,
          blurb: newProj.blurb,
          stack,
          live_url: newProj.liveUrl,
          github_url: newProj.githubUrl,
        }),
      })
      if (!res.ok) throw new Error('Failed to create project')
      setIsAdding(false)
      setNewProj({
        name: '',
        year: new Date().getFullYear().toString(),
        blurb: '',
        stackString: '',
        liveUrl: '',
        githubUrl: '',
      })
      onDataUpdated()
      showNotification('Project created successfully')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingProj) return
    try {
      const res = await fetch(`/api/admin/projects/${editingProj.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...editingProj,
          live_url: editingProj.liveUrl,
          github_url: editingProj.githubUrl,
        }),
      })
      if (!res.ok) throw new Error('Failed to update project')
      setEditingProj(null)
      onDataUpdated()
      showNotification('Project updated successfully')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return
    try {
      const res = await fetch(`/api/admin/projects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to delete project')
      onDataUpdated()
      showNotification('Project deleted')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= projects.length) return

    const reordered = [...projects]
    const [moved] = reordered.splice(index, 1)
    reordered.splice(targetIndex, 0, moved)
    setProjects(reordered)

    try {
      await fetch('/api/admin/projects/reorder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ids: reordered.map((p) => p.id) }),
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
            <h2 className="display-lg text-xl">Featured Projects & Case Studies</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Manage projects appearing in the interactive 3D horizontal rail carousel.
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
              + Add Project
            </button>
          </div>
        </div>

        {/* Add Project Form */}
        {isAdding && (
          <form onSubmit={handleCreate} className="mt-6 rounded-xl border border-vermillion/40 bg-paper-deep/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-vermillion">
                Add New Project
              </h3>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="font-mono text-xs text-ink-soft hover:text-ink"
              >
                ✕ Cancel
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block font-mono text-xs text-ink-soft uppercase">Project Name</label>
                <input
                  type="text"
                  required
                  value={newProj.name}
                  onChange={(e) => setNewProj({ ...newProj, name: e.target.value })}
                  placeholder="e.g. Social Media Platform"
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">Year</label>
                <input
                  type="text"
                  required
                  value={newProj.year}
                  onChange={(e) => setNewProj({ ...newProj, year: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs text-ink-soft uppercase">Blurb / Description</label>
              <textarea
                required
                rows={3}
                value={newProj.blurb}
                onChange={(e) => setNewProj({ ...newProj, blurb: e.target.value })}
                placeholder="A full social app: JWT auth and role-based access..."
                className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-ink-soft uppercase">
                Tech Stack (comma or space separated)
              </label>
              <input
                type="text"
                required
                value={newProj.stackString}
                onChange={(e) => setNewProj({ ...newProj, stackString: e.target.value })}
                placeholder="Java, Spring Boot, React, MySQL, Docker"
                className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">Live Demo URL (optional)</label>
                <input
                  type="text"
                  value={newProj.liveUrl}
                  onChange={(e) => setNewProj({ ...newProj, liveUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">GitHub URL (optional)</label>
                <input
                  type="text"
                  value={newProj.githubUrl}
                  onChange={(e) => setNewProj({ ...newProj, githubUrl: e.target.value })}
                  placeholder="https://github.com/..."
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn btn-solid text-xs">
                Create Project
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

        {/* Edit Project Form */}
        {editingProj && (
          <form onSubmit={handleUpdate} className="mt-6 rounded-xl border border-vermillion/40 bg-paper-deep/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-vermillion">
                Edit Project: {editingProj.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProj(null)}
                className="font-mono text-xs text-ink-soft hover:text-ink"
              >
                ✕ Cancel
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block font-mono text-xs text-ink-soft uppercase">Project Name</label>
                <input
                  type="text"
                  required
                  value={editingProj.name}
                  onChange={(e) => setEditingProj({ ...editingProj, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">Year</label>
                <input
                  type="text"
                  required
                  value={editingProj.year}
                  onChange={(e) => setEditingProj({ ...editingProj, year: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs text-ink-soft uppercase">Blurb / Description</label>
              <textarea
                required
                rows={3}
                value={editingProj.blurb}
                onChange={(e) => setEditingProj({ ...editingProj, blurb: e.target.value })}
                className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-ink-soft uppercase">
                Tech Stack (comma separated)
              </label>
              <input
                type="text"
                value={editingProj.stack.join(', ')}
                onChange={(e) =>
                  setEditingProj({
                    ...editingProj,
                    stack: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
                className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">Live Demo URL</label>
                <input
                  type="text"
                  value={editingProj.liveUrl || ''}
                  onChange={(e) => setEditingProj({ ...editingProj, liveUrl: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-ink-soft uppercase">GitHub URL</label>
                <input
                  type="text"
                  value={editingProj.githubUrl || ''}
                  onChange={(e) => setEditingProj({ ...editingProj, githubUrl: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn btn-solid text-xs">
                Update Project
              </button>
              <button
                type="button"
                onClick={() => setEditingProj(null)}
                className="btn btn-outline text-xs"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Project Cards List */}
        <div className="mt-6 space-y-4">
          {siteData.projects.map((proj, idx) => (
            <div
              key={proj.id}
              className="rounded-xl border border-paper-edge bg-paper-deep/20 p-5 transition-colors hover:border-paper-edge"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-vermillion font-bold">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="display-lg text-lg font-semibold">{proj.name}</h3>
                    <span className="rounded bg-paper-deep px-2 py-0.5 font-mono text-xs text-ink-faint">
                      {proj.year}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-ink-soft max-w-2xl">{proj.blurb}</p>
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
                    disabled={idx === siteData.projects.length - 1}
                    onClick={() => handleMove(idx, 'down')}
                    className="rounded px-2 py-1 font-mono text-xs text-ink-soft hover:bg-paper-deep disabled:opacity-30"
                    title="Move Down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProj(proj)}
                    className="rounded border border-paper-edge px-3 py-1 font-mono text-xs text-ink hover:border-vermillion hover:text-vermillion"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(proj.id)}
                    className="rounded border border-red-500/20 px-3 py-1 font-mono text-xs text-red-600 hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-paper-edge/50 pt-3">
                {proj.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full bg-paper-deep px-2.5 py-0.5 font-mono text-[0.7rem] text-ink-soft"
                  >
                    {tech}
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
