import { useState } from 'react'
import type { FormEvent } from 'react'
import type { SiteData, CertificationItem, EducationItem } from '../../../types/content'

interface CertsEduTabProps {
  siteData: SiteData
  token: string
  onDataUpdated: () => void
}

export default function CertsEduTab({ siteData, token, onDataUpdated }: CertsEduTabProps) {
  // Certifications state
  const [certs, setCerts] = useState<CertificationItem[]>(siteData.certifications)
  const [editingCert, setEditingCert] = useState<CertificationItem | null>(null)
  const [newCert, setNewCert] = useState({ name: '', issuer: '', year: '', url: '' })
  const [isAddingCert, setIsAddingCert] = useState(false)

  // Education state
  const [edu, setEdu] = useState<EducationItem[]>(siteData.education)
  const [editingEdu, setEditingEdu] = useState<EducationItem | null>(null)
  const [newEdu, setNewEdu] = useState({ school: '', detail: '', period: '', score: '' })
  const [isAddingEdu, setIsAddingEdu] = useState(false)

  const [msg, setMsg] = useState<string | null>(null)
  const showNotification = (text: string) => {
    setMsg(text)
    setTimeout(() => setMsg(null), 3000)
  }

  // Certification Handlers
  const handleCreateCert = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/admin/certifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newCert),
      })
      if (!res.ok) throw new Error('Failed to create certification')
      setIsAddingCert(false)
      setNewCert({ name: '', issuer: '', year: '', url: '' })
      onDataUpdated()
      showNotification('Certification added')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleUpdateCert = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingCert) return
    try {
      const res = await fetch(`/api/admin/certifications/${editingCert.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(editingCert),
      })
      if (!res.ok) throw new Error('Failed to update certification')
      setEditingCert(null)
      onDataUpdated()
      showNotification('Certification updated')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleDeleteCert = async (id: string) => {
    if (!confirm('Delete this certification?')) return
    try {
      const res = await fetch(`/api/admin/certifications/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to delete certification')
      onDataUpdated()
      showNotification('Certification deleted')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleMoveCert = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= certs.length) return
    const reordered = [...certs]
    const [moved] = reordered.splice(index, 1)
    reordered.splice(targetIndex, 0, moved)
    setCerts(reordered)
    try {
      await fetch('/api/admin/certifications/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ids: reordered.map((c) => c.id) }),
      })
      onDataUpdated()
    } catch (err: any) {
      alert(err.message)
    }
  }

  // Education Handlers
  const handleCreateEdu = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/admin/education', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newEdu),
      })
      if (!res.ok) throw new Error('Failed to add education')
      setIsAddingEdu(false)
      setNewEdu({ school: '', detail: '', period: '', score: '' })
      onDataUpdated()
      showNotification('Education entry added')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleUpdateEdu = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingEdu) return
    try {
      const res = await fetch(`/api/admin/education/${editingEdu.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(editingEdu),
      })
      if (!res.ok) throw new Error('Failed to update education')
      setEditingEdu(null)
      onDataUpdated()
      showNotification('Education updated')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleDeleteEdu = async (id: string) => {
    if (!confirm('Delete this education entry?')) return
    try {
      const res = await fetch(`/api/admin/education/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to delete education entry')
      onDataUpdated()
      showNotification('Education deleted')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleMoveEdu = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= edu.length) return
    const reordered = [...edu]
    const [moved] = reordered.splice(index, 1)
    reordered.splice(targetIndex, 0, moved)
    setEdu(reordered)
    try {
      await fetch('/api/admin/education/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ids: reordered.map((e) => e.id) }),
      })
      onDataUpdated()
    } catch (err: any) {
      alert(err.message)
    }
  }

  return (
    <div className="space-y-10">
      {/* Certifications Section */}
      <div className="rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="display-lg text-xl">Certifications</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Licenses, verified credentials, and technical course completions.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {msg && (
              <span className="rounded-full bg-green-500/10 px-3 py-1 font-mono text-xs text-green-700">
                {msg}
              </span>
            )}
            <button
              onClick={() => setIsAddingCert(true)}
              className="btn btn-solid text-xs uppercase tracking-wider"
            >
              + Add Certification
            </button>
          </div>
        </div>

        {/* Add Cert Form */}
        {isAddingCert && (
          <form onSubmit={handleCreateCert} className="mt-6 rounded-xl border border-vermillion/40 bg-paper-deep/40 p-5 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-vermillion font-semibold">
              New Certification
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  required
                  placeholder="Certification Name"
                  value={newCert.name}
                  onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
                  className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <input
                  type="text"
                  required
                  placeholder="Issuer (e.g. Udemy, Microsoft)"
                  value={newCert.issuer}
                  onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                  className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Year (e.g. 2025)"
                value={newCert.year}
                onChange={(e) => setNewCert({ ...newCert, year: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                placeholder="Certificate Verification URL (optional)"
                value={newCert.url}
                onChange={(e) => setNewCert({ ...newCert, url: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn btn-solid text-xs">Save</button>
              <button type="button" onClick={() => setIsAddingCert(false)} className="btn btn-outline text-xs">Cancel</button>
            </div>
          </form>
        )}

        {/* Edit Cert Form */}
        {editingCert && (
          <form onSubmit={handleUpdateCert} className="mt-6 rounded-xl border border-vermillion/40 bg-paper-deep/40 p-5 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-vermillion font-semibold">
              Edit Certification
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  required
                  value={editingCert.name}
                  onChange={(e) => setEditingCert({ ...editingCert, name: e.target.value })}
                  className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <input
                  type="text"
                  required
                  value={editingCert.issuer}
                  onChange={(e) => setEditingCert({ ...editingCert, issuer: e.target.value })}
                  className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={editingCert.year}
                onChange={(e) => setEditingCert({ ...editingCert, year: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                value={editingCert.url || ''}
                onChange={(e) => setEditingCert({ ...editingCert, url: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn btn-solid text-xs">Update</button>
              <button type="button" onClick={() => setEditingCert(null)} className="btn btn-outline text-xs">Cancel</button>
            </div>
          </form>
        )}

        {/* Certs List */}
        <div className="mt-4 divide-y divide-paper-edge/50">
          {siteData.certifications.map((cert, idx) => (
            <div key={cert.id} className="flex items-center justify-between py-3">
              <div>
                <span className="font-medium text-ink">{cert.name}</span>
                <span className="ml-3 font-mono text-xs text-ink-faint">
                  {cert.issuer} {cert.year}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveCert(idx, 'up')}
                  className="px-1.5 py-0.5 font-mono text-xs text-ink-soft disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={idx === siteData.certifications.length - 1}
                  onClick={() => handleMoveCert(idx, 'down')}
                  className="px-1.5 py-0.5 font-mono text-xs text-ink-soft disabled:opacity-30"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCert(cert)}
                  className="rounded border border-paper-edge px-2 py-0.5 font-mono text-xs hover:text-vermillion"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCert(cert.id)}
                  className="rounded border border-red-500/20 px-2 py-0.5 font-mono text-xs text-red-600 hover:bg-red-50"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Education Section */}
      <div className="rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="display-lg text-xl">Education</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Colleges, schools, degrees, and academic marks.
            </p>
          </div>
          <button
            onClick={() => setIsAddingEdu(true)}
            className="btn btn-solid text-xs uppercase tracking-wider"
          >
            + Add Education
          </button>
        </div>

        {/* Add Edu Form */}
        {isAddingEdu && (
          <form onSubmit={handleCreateEdu} className="mt-6 rounded-xl border border-vermillion/40 bg-paper-deep/40 p-5 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-vermillion font-semibold">
              New Education Record
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Degree / Program (e.g. B.Tech, Computer Science)"
                value={newEdu.detail}
                onChange={(e) => setNewEdu({ ...newEdu, detail: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="School / College Name"
                value={newEdu.school}
                onChange={(e) => setNewEdu({ ...newEdu, school: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Period (e.g. 2020 — 2024)"
                value={newEdu.period}
                onChange={(e) => setNewEdu({ ...newEdu, period: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Score / CGPA (e.g. CGPA 8.3 / 91%)"
                value={newEdu.score}
                onChange={(e) => setNewEdu({ ...newEdu, score: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn btn-solid text-xs">Save</button>
              <button type="button" onClick={() => setIsAddingEdu(false)} className="btn btn-outline text-xs">Cancel</button>
            </div>
          </form>
        )}

        {/* Edit Edu Form */}
        {editingEdu && (
          <form onSubmit={handleUpdateEdu} className="mt-6 rounded-xl border border-vermillion/40 bg-paper-deep/40 p-5 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-vermillion font-semibold">
              Edit Education
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={editingEdu.detail}
                onChange={(e) => setEditingEdu({ ...editingEdu, detail: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                required
                value={editingEdu.school}
                onChange={(e) => setEditingEdu({ ...editingEdu, school: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={editingEdu.period}
                onChange={(e) => setEditingEdu({ ...editingEdu, period: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                required
                value={editingEdu.score}
                onChange={(e) => setEditingEdu({ ...editingEdu, score: e.target.value })}
                className="w-full rounded-lg border border-paper-edge bg-paper px-3 py-1.5 text-sm"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn btn-solid text-xs">Update</button>
              <button type="button" onClick={() => setEditingEdu(null)} className="btn btn-outline text-xs">Cancel</button>
            </div>
          </form>
        )}

        {/* Edu List */}
        <div className="mt-4 divide-y divide-paper-edge/50">
          {siteData.education.map((item, idx) => (
            <div key={item.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium text-ink">{item.detail}</p>
                <p className="font-mono text-xs text-ink-soft">
                  {item.school} · {item.period} · <span className="text-vermillion">{item.score}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveEdu(idx, 'up')}
                  className="px-1.5 py-0.5 font-mono text-xs text-ink-soft disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={idx === siteData.education.length - 1}
                  onClick={() => handleMoveEdu(idx, 'down')}
                  className="px-1.5 py-0.5 font-mono text-xs text-ink-soft disabled:opacity-30"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => setEditingEdu(item)}
                  className="rounded border border-paper-edge px-2 py-0.5 font-mono text-xs hover:text-vermillion"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteEdu(item.id)}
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
