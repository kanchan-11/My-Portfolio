import { useState } from 'react'
import type { FormEvent } from 'react'

interface SettingsTabProps {
  token: string
  onDataUpdated: () => void
  onNavigateTab?: (tab: string) => void
}

export default function SettingsTab({ token, onDataUpdated, onNavigateTab }: SettingsTabProps) {
  // Password state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passMsg, setPassMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [savingPass, setSavingPass] = useState(false)

  // Reset seed state
  const [resetting, setResetting] = useState(false)
  const [resetMsg, setResetMsg] = useState<string | null>(null)

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault()
    setPassMsg(null)

    if (newPassword !== confirmPassword) {
      setPassMsg({ type: 'error', text: 'New passwords do not match' })
      return
    }

    if (newPassword.length < 6) {
      setPassMsg({ type: 'error', text: 'Password must be at least 6 characters' })
      return
    }

    try {
      setSavingPass(true)
      const res = await fetch('/api/auth/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update password')

      setPassMsg({ type: 'success', text: 'Password updated successfully' })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: any) {
      setPassMsg({ type: 'error', text: err.message })
    } finally {
      setSavingPass(false)
    }
  }

  const handleResetSeed = async () => {
    const confirmed = confirm(
      '⚠️ WARNING: Are you sure you want to restore the initial seed data? This will overwrite your current database with the default portfolio content.',
    )
    if (!confirmed) return

    try {
      setResetting(true)
      const res = await fetch('/api/admin/reset-seed', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to reset')

      setResetMsg('Database successfully reset to default seed data!')
      setTimeout(() => setResetMsg(null), 4000)
      onDataUpdated()
    } catch (err: any) {
      alert(err.message)
    } finally {
      setResetting(false)
    }
  }

  return (
    <div className="space-y-10">
      {/* Change Password */}
      <div className="rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
        <h2 className="display-lg text-xl">Admin Security & Password</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Update the password used to access this Content Management System.
        </p>

        {passMsg && (
          <div
            className={`mt-4 rounded-lg p-3 text-sm font-mono ${
              passMsg.type === 'success'
                ? 'border border-green-500/30 bg-green-500/10 text-green-700'
                : 'border border-red-500/30 bg-red-500/10 text-red-600'
            }`}
          >
            {passMsg.text}
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="mt-6 max-w-md space-y-4">
          <div>
            <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
              New Password
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-paper-edge bg-paper px-3 py-2 text-sm text-ink focus:border-vermillion focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={savingPass}
            className="btn btn-solid text-xs uppercase tracking-wider disabled:opacity-50"
          >
            {savingPass ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Backup & Restore Shortcut */}
      <div className="rounded-2xl border border-paper-edge bg-paper p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="display-lg text-xl">Site Backup & Restore</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Download your complete portfolio data as a portable ZIP archive with page-specific JSONs, or restore from an existing backup.
            </p>
          </div>
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('backup-restore')}
              className="rounded-full bg-ink px-5 py-2 font-mono text-xs font-semibold tracking-wider text-paper uppercase transition-colors hover:bg-vermillion cursor-pointer"
            >
              Open Backup & Restore →
            </button>
          )}
        </div>
      </div>

      {/* Database Reset / Seed Management */}
      <div className="rounded-2xl border border-red-500/30 bg-paper p-6 sm:p-8">
        <h2 className="display-lg text-xl text-red-600">Database Management & Reset</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Restore the portfolio database to its initial clean factory seed data at any time.
        </p>

        {resetMsg && (
          <div className="mt-4 rounded-lg border border-green-500/30 bg-green-500/10 p-3 font-mono text-xs text-green-700">
            {resetMsg}
          </div>
        )}

        <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-xs text-ink-soft">
          <p className="font-semibold text-red-700">Caution:</p>
          <p className="mt-1">
            Restoring the seed data will replace all custom edits in the database with the initial site copy from Kanchan's portfolio.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetSeed}
          disabled={resetting}
          className="mt-6 rounded-full border border-red-500 bg-red-500/10 px-6 py-2.5 font-mono text-xs font-semibold tracking-wider text-red-600 uppercase transition-colors hover:bg-red-500 hover:text-white disabled:opacity-50 cursor-pointer"
        >
          {resetting ? 'Restoring Seed Data...' : 'Reset Database to Factory Seed'}
        </button>
      </div>
    </div>
  )
}
