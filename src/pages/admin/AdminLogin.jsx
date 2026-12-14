import { useState } from 'react'
import { Lock, ArrowUpRight, Loader2 } from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { getPublicSiteUrl } from '../../utils/subdomain'

export default function AdminLogin({ onSuccess }) {
  const { data } = useSiteData()
  const [email, setEmail] = useState('admin@azumasama.com')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(body.error || 'Sign in failed.')
      }
      onSuccess(body.token, body.email)
    } catch (err) {
      setError(err.message || 'Sign in failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen bg-[#050608] text-white flex flex-col items-center justify-center px-5 py-12 relative overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(70% 60% at 50% 0%, rgba(0, 212, 255, 0.16), transparent 65%)',
      }}
    >
      <div className="w-full max-w-md rounded-[18px] bg-[#0e1015] border border-white/10 p-7 sm:p-9 shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
        {/* Mascot Badge */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-black border border-[#00D4FF]/50 flex items-center justify-center shadow-[0_0_32px_rgba(0,212,255,0.22)] mb-4">
            <img
              src={data.logo || '/logo.png'}
              alt="Azumasama Emblem"
              className="h-14 w-auto object-contain"
            />
          </div>
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#00D4FF] mb-1.5">
            Artist Studio Portal
          </span>
          <h1 className="text-[28px] leading-tight font-medium text-white">
            {data.brandParts?.first || 'Azuma'}
            <em className="font-serif-italic text-[#00D4FF] font-normal">
              {data.brandParts?.second || 'sama'}
            </em>{' '}
            Admin
          </h1>
          <p className="mt-2 text-[14px] text-white/55">
            Sign in to upload music, videos, shows, merch, and review booking inquiries.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="block text-[13px] text-white/70 mb-1.5">
              Admin Email
            </span>
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@azumasama.com"
              className="w-full rounded-[10px] bg-black border border-white/15 px-4 py-3 text-[15px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#00D4FF]"
            />
          </label>

          <label className="block">
            <span className="block text-[13px] text-white/70 mb-1.5">
              Password
            </span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full rounded-[10px] bg-black border border-white/15 px-4 py-3 text-[15px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#00D4FF]"
            />
          </label>

          {error && (
            <p className="text-[13px] text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-[8px] px-3.5 py-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-pill btn-pill-solid w-full mt-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                Sign In to Studio
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between text-[12px] text-white/50">
          <span>Subdomain: admin.azumasama.com</span>
          <a
            href={getPublicSiteUrl()}
            className="inline-flex items-center gap-1 text-white/75 hover:text-[#00D4FF] transition-colors"
          >
            Live Site
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  )
}
