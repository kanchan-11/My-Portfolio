import { useState } from 'react'
import type { FormEvent } from 'react'

interface AdminLoginProps {
  onLoginSuccess: (token: string, username: string) => void
}

export default function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Login failed')
      }

      localStorage.setItem('portfolio_admin_token', data.token)
      localStorage.setItem('portfolio_admin_user', JSON.stringify(data.user))
      onLoginSuccess(data.token, data.user.username)
    } catch (err: any) {
      setError(err.message || 'Failed to sign in')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-12 text-ink">
      <div className="w-full max-w-md rounded-2xl border border-paper-edge bg-paper-deep/70 p-8 shadow-xl backdrop-blur-md sm:p-10">
        <div className="mb-8 text-center">
          <a href="#top" className="display-lg text-2xl tracking-tight">
            Kanchan <span className="italic text-vermillion">Agarwal</span>
          </a>
          <h1 className="mt-4 font-mono text-sm tracking-widest text-vermillion uppercase">
            Admin CMS Portal
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            Manage and update all site content and SQLite database
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2.5 text-sm text-ink transition-colors focus:border-vermillion focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs tracking-wider text-ink-soft uppercase">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-lg border border-paper-edge bg-paper px-4 py-2.5 text-sm text-ink transition-colors focus:border-vermillion focus:outline-none"
            />
          </div>

          <div className="rounded-lg border border-paper-edge/60 bg-paper/60 p-3 font-mono text-xs text-ink-faint">
            <span className="font-bold text-vermillion">Default Credentials:</span>
            <div className="mt-1 flex justify-between">
              <span>User: <code className="text-ink">admin</code></span>
              <span>Pass: <code className="text-ink">admin123</code></span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-solid w-full cursor-pointer justify-center py-3 text-sm font-medium tracking-wide disabled:opacity-50"
          >
            {submitting ? 'Authenticating...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <a
            href="#top"
            className="font-mono text-xs text-ink-soft transition-colors hover:text-vermillion"
          >
            ← Return to Portfolio Website
          </a>
        </div>
      </div>
    </div>
  )
}
