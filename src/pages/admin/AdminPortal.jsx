import { useEffect, useMemo, useState } from 'react'
import {
  LayoutDashboard,
  Film,
  Music2,
  Calendar,
  Images,
  ShoppingBag,
  Inbox,
  Settings,
  LogOut,
  ExternalLink,
  Save,
  Plus,
  Trash2,
  Check,
  Loader2,
  Menu,
  X,
  Mail,
  Copy,
  RotateCcw,
  Globe,
} from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { getPublicSiteUrl, getAdminSubdomainExample } from '../../utils/subdomain'
import AdminLogin from './AdminLogin'
import FileUploadField from './FileUploadField'

const TOKEN_KEY = 'azumasama_admin_token'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'hero', label: 'Hero & Brand', icon: Film },
  { id: 'music', label: 'Music & Videos', icon: Music2 },
  { id: 'shows', label: 'Shows & Tour', icon: Calendar },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'shop', label: 'Shop / Merch', icon: ShoppingBag },
  { id: 'bookings', label: 'Bookings Inbox', icon: Inbox },
  { id: 'settings', label: 'Settings & Domain', icon: Settings },
]

const STATUS_BADGE = {
  new: 'bg-[#00D4FF]/15 text-[#00D4FF] border-[#00D4FF]/40',
  reviewed: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  confirmed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  declined: 'bg-white/10 text-white/50 border-white/15',
}

export default function AdminPortal() {
  const { data: liveData, setSiteData } = useSiteData()
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '')
  const [adminEmail, setAdminEmail] = useState('')
  const [authChecked, setAuthChecked] = useState(false)

  const [tab, setTab] = useState('overview')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [draft, setDraft] = useState(() => structuredClone(liveData))
  const [hasUnsaved, setHasUnsaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  const [bookings, setBookings] = useState([])
  const [rsvps, setRsvps] = useState([])
  const [bookingFilter, setBookingFilter] = useState('all')
  const [newMarqueeText, setNewMarqueeText] = useState('')

  // Password form state
  const [pwForm, setPwForm] = useState({
    newEmail: '',
    currentPassword: '',
    newPassword: '',
  })
  const [pwStatus, setPwStatus] = useState({ type: '', text: '' })

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3200)
  }

  // Verify stored token on load
  useEffect(() => {
    let active = true
    const check = async () => {
      if (!token) {
        if (active) setAuthChecked(true)
        return
      }
      try {
        const res = await fetch('/api/admin/me', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const body = await res.json()
          if (active) {
            setAdminEmail(body.email)
            setPwForm((p) => ({ ...p, newEmail: body.email }))
          }
        } else if (active) {
          sessionStorage.removeItem(TOKEN_KEY)
          setToken('')
        }
      } catch {
        // leave token as-is if transient network blip
      } finally {
        if (active) setAuthChecked(true)
      }
    }
    check()
    return () => {
      active = false
    }
  }, [token])

  // Sync draft when liveData loads initially (if user hasn't started editing)
  useEffect(() => {
    if (!hasUnsaved) {
      setDraft(structuredClone(liveData))
    }
  }, [liveData, hasUnsaved])

  // Load Bookings & RSVPs once authenticated
  const fetchInbox = async (authToken) => {
    try {
      const [bkRes, rsvpRes] = await Promise.all([
        fetch('/api/admin/bookings', {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
        fetch('/api/admin/rsvps', {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
      ])
      if (bkRes.ok) {
        const { bookings: list } = await bkRes.json()
        setBookings(list || [])
      }
      if (rsvpRes.ok) {
        const { rsvps: list } = await rsvpRes.json()
        setRsvps(list || [])
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    if (token && authChecked) {
      fetchInbox(token)
    }
  }, [token, authChecked])

  const handleLoginSuccess = (newToken, email) => {
    sessionStorage.setItem(TOKEN_KEY, newToken)
    setToken(newToken)
    setAdminEmail(email)
    setPwForm((p) => ({ ...p, newEmail: email }))
    setAuthChecked(true)
  }

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_KEY)
    setToken('')
    setAdminEmail('')
  }

  const updateDraft = (updater) => {
    setDraft((prev) => {
      const next = structuredClone(prev)
      updater(next)
      return next
    })
    setHasUnsaved(true)
  }

  const handleSaveSite = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/site', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(draft),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.error || 'Could not save changes.')
      setSiteData(body.data)
      setHasUnsaved(false)
      showToast('Changes published to live site!')
    } catch (err) {
      showToast(`Error: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const handleResetDemo = async () => {
    if (!window.confirm('Restore all sections back to the original demo content?')) {
      return
    }
    try {
      const res = await fetch('/api/admin/site/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const body = await res.json()
        setSiteData(body.data)
        setDraft(structuredClone(body.data))
        setHasUnsaved(false)
        showToast('Restored demo defaults.')
      }
    } catch {
      showToast('Could not reset defaults.')
    }
  }

  const handleBookingUpdate = async (id, patch) => {
    try {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      })
      if (res.ok) {
        const { booking } = await res.json()
        setBookings((prev) => prev.map((b) => (b.id === id ? booking : b)))
        showToast('Booking updated.')
      }
    } catch {
      showToast('Failed to update booking.')
    }
  }

  const handleBookingDelete = async (id) => {
    if (!window.confirm('Delete this booking inquiry?')) return
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      setBookings((prev) => prev.filter((b) => b.id !== id))
      showToast('Booking deleted.')
    }
  }

  const handleRsvpDelete = async (id) => {
    const res = await fetch(`/api/admin/rsvps/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      setRsvps((prev) => prev.filter((r) => r.id !== id))
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setPwStatus({ type: '', text: '' })
    try {
      const res = await fetch('/api/admin/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(pwForm),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.error || 'Could not update credentials.')
      sessionStorage.setItem(TOKEN_KEY, body.token)
      setToken(body.token)
      setAdminEmail(body.email)
      setPwForm({ newEmail: body.email, currentPassword: '', newPassword: '' })
      setPwStatus({ type: 'ok', text: 'Admin login credentials updated!' })
    } catch (err) {
      setPwStatus({ type: 'err', text: err.message })
    }
  }

  const unreadCount = useMemo(
    () => bookings.filter((b) => b.status === 'new').length,
    [bookings]
  )

  const filteredBookings = useMemo(() => {
    if (bookingFilter === 'all') return bookings
    return bookings.filter((b) => b.status === bookingFilter)
  }, [bookings, bookingFilter])

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#050608] text-white flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#00D4FF] animate-spin" />
      </div>
    )
  }

  if (!token) {
    return <AdminLogin onSuccess={handleLoginSuccess} />
  }

  const inputCls =
    'w-full rounded-[9px] bg-black border border-white/15 px-3.5 py-2.5 text-[14px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#00D4FF]'

  return (
    <div className="min-h-screen bg-[#06070A] text-white flex flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#0B0D12]/95 backdrop-blur-md border-b border-white/10 px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src={draft.logo || '/logo.png'}
            alt="Logo"
            className="h-8 w-auto object-contain"
          />
          <span className="font-display font-bold tracking-[0.14em] text-[14px] uppercase">
            {draft.name} <span className="text-[#00D4FF]">Admin</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          aria-label="Toggle admin menu"
          className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-white"
        >
          {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? 'fixed inset-0 z-40 flex' : 'hidden'
        } lg:flex lg:static lg:w-[265px] lg:shrink-0 flex-col bg-[#0B0D12] border-r border-white/10`}
      >
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-black border border-[#00D4FF]/50 flex items-center justify-center p-1.5">
              <img
                src={draft.logo || '/logo.png'}
                alt="Azumasama"
                className="h-8 w-auto object-contain"
              />
            </div>
            <div>
              <p className="font-display font-bold uppercase tracking-[0.12em] text-[14px] leading-tight">
                {draft.name}
              </p>
              <span className="text-[11px] text-[#00D4FF] tracking-[0.12em] uppercase">
                Artist Admin
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden w-9 h-9 rounded-full border border-white/15 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id)
                  setMobileNavOpen(false)
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[10px] text-[14px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#00D4FF]/15 text-[#00D4FF] border border-[#00D4FF]/35 font-medium'
                    : 'text-white/70 hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {item.id === 'bookings' && unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#00D4FF] text-[#050C1B] text-[11px] font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2.5">
          <a
            href={getPublicSiteUrl()}
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-white/20 text-[13px] text-white/85 hover:border-[#00D4FF] hover:text-[#00D4FF] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Live Website
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 text-[12px] text-white/50 hover:text-rose-400 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out ({adminEmail || 'Admin'})
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Publish Bar */}
        <div className="sticky top-0 lg:top-0 z-20 bg-[#06070A]/90 backdrop-blur-md border-b border-white/10 px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] sm:text-[22px] font-medium text-white">
              {NAV_ITEMS.find((n) => n.id === tab)?.label}
            </h1>
            <p className="text-[12px] text-white/50">
              {hasUnsaved
                ? 'You have unsaved edits — click Publish Changes to update the live website.'
                : 'Live website is up to date.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {toast && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[12px]">
                <Check className="w-3.5 h-3.5" />
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={handleSaveSite}
              disabled={saving || !hasUnsaved}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                hasUnsaved
                  ? 'bg-[#00D4FF] text-[#050C1B] hover:bg-white shadow-[0_0_24px_rgba(0,212,255,0.35)]'
                  : 'bg-white/10 text-white/45 cursor-not-allowed'
              }`}
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Publish Changes
                </>
              )}
            </button>
          </div>
        </div>

        {/* Active Tab Workspace */}
        <div className="p-5 sm:p-8 max-w-5xl w-full space-y-8">
          {/* ==================== OVERVIEW ==================== */}
          {tab === 'overview' && (
            <div className="space-y-7">
              <div className="rounded-[16px] bg-gradient-to-br from-[#00D4FF]/15 via-[#0E1117] to-[#0E1117] border border-[#00D4FF]/25 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#00D4FF]">
                    Welcome back
                  </span>
                  <h2 className="text-[26px] font-medium mt-1">
                    Manage {draft.name}’s Official Website
                  </h2>
                  <p className="text-[14px] text-white/65 mt-1 max-w-xl">
                    Upload your latest hero video, drop new tracks, add tour dates,
                    manage merch, and reply to booking inquiries — no coding needed.
                  </p>
                </div>
                <a
                  href={getPublicSiteUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-pill btn-pill-solid shrink-0"
                >
                  Open Live Site
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  {
                    label: 'New Bookings',
                    val: unreadCount,
                    sub: `${bookings.length} total`,
                    target: 'bookings',
                    highlight: unreadCount > 0,
                  },
                  {
                    label: 'Releases',
                    val: draft.releases?.length || 0,
                    sub: `${draft.featuredTracks?.length || 0} featured tracks`,
                    target: 'music',
                  },
                  {
                    label: 'Upcoming Shows',
                    val: draft.shows?.length || 0,
                    sub: `${rsvps.length} ticket RSVPs`,
                    target: 'shows',
                  },
                  {
                    label: 'Shop & Gallery',
                    val: `${draft.shopItems?.length || 0} / ${draft.gallery?.length || 0}`,
                    sub: 'Merch items / photos',
                    target: 'shop',
                  },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setTab(stat.target)}
                    className={`text-left rounded-[14px] p-5 border transition-colors cursor-pointer ${
                      stat.highlight
                        ? 'bg-[#00D4FF]/10 border-[#00D4FF]/45'
                        : 'bg-[#0E1117] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <span className="text-[12px] uppercase tracking-[0.14em] text-white/55">
                      {stat.label}
                    </span>
                    <p className="text-[32px] font-medium mt-1 text-white">
                      {stat.val}
                    </p>
                    <span className="text-[12px] text-[#00D4FF]">{stat.sub}</span>
                  </button>
                ))}
              </div>

              {/* Quick Actions */}
              <div>
                <h3 className="text-[14px] uppercase tracking-[0.16em] text-white/50 mb-3">
                  Quick Actions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    type="button"
                    onClick={() => setTab('hero')}
                    className="rounded-[14px] bg-[#0E1117] border border-white/10 hover:border-[#00D4FF]/50 p-5 text-left transition-colors cursor-pointer"
                  >
                    <Film className="w-5 h-5 text-[#00D4FF] mb-3" />
                    <p className="text-[15px] font-medium">Upload Hero Video</p>
                    <p className="text-[13px] text-white/55 mt-1">
                      Drop an MP4 clip to loop behind the homepage header.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('music')}
                    className="rounded-[14px] bg-[#0E1117] border border-white/10 hover:border-[#00D4FF]/50 p-5 text-left transition-colors cursor-pointer"
                  >
                    <Music2 className="w-5 h-5 text-[#00D4FF] mb-3" />
                    <p className="text-[15px] font-medium">Post New Release / Video</p>
                    <p className="text-[13px] text-white/55 mt-1">
                      Paste a YouTube link or upload MP3 previews & cover art.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('bookings')}
                    className="rounded-[14px] bg-[#0E1117] border border-white/10 hover:border-[#00D4FF]/50 p-5 text-left transition-colors cursor-pointer"
                  >
                    <Inbox className="w-5 h-5 text-[#00D4FF] mb-3" />
                    <p className="text-[15px] font-medium">Review Booking Requests</p>
                    <p className="text-[13px] text-white/55 mt-1">
                      Read promoter inquiries and mark shows confirmed.
                    </p>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== HERO & BRANDING ==================== */}
          {tab === 'hero' && (
            <div className="space-y-6">
              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-5">
                <h2 className="text-[18px] font-medium">Hero Background Video & Poster</h2>
                <FileUploadField
                  label="Hero Background Video (.mp4 / .webm)"
                  hint="Recommended: 10–30 second muted 1080p MP4 clip (up to 150MB). Loops automatically full-screen."
                  value={draft.hero?.videoSrc}
                  onChange={(url) =>
                    updateDraft((d) => {
                      d.hero.videoSrc = url
                    })
                  }
                  token={token}
                  mediaType="video"
                  allowClear
                />

                <FileUploadField
                  label="Hero Fallback Poster Image"
                  hint="Shown instantly while the video loads (or if no video is uploaded)."
                  value={draft.hero?.posterImage}
                  onChange={(url) =>
                    updateDraft((d) => {
                      d.hero.posterImage = url
                    })
                  }
                  token={token}
                  mediaType="image"
                />
              </div>

              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-5">
                <h2 className="text-[18px] font-medium">Artist Identity & Logo</h2>
                <FileUploadField
                  label="Artist Emblem Logo (PNG with transparent background works best)"
                  value={draft.logo}
                  onChange={(url) =>
                    updateDraft((d) => {
                      d.logo = url
                    })
                  }
                  token={token}
                  mediaType="image"
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block">
                    <span className="block text-[12px] text-white/60 mb-1.5">
                      Artist Full Name
                    </span>
                    <input
                      type="text"
                      value={draft.name || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.name = e.target.value
                        })
                      }
                      className={inputCls}
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[12px] text-white/60 mb-1.5">
                      Brand Part 1 (White)
                    </span>
                    <input
                      type="text"
                      value={draft.brandParts?.first || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.brandParts.first = e.target.value
                        })
                      }
                      className={inputCls}
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[12px] text-white/60 mb-1.5">
                      Brand Part 2 (Cyan Accent)
                    </span>
                    <input
                      type="text"
                      value={draft.brandParts?.second || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.brandParts.second = e.target.value
                        })
                      }
                      className={inputCls}
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="block text-[12px] text-white/60 mb-1.5">
                    Tagline (shown at bottom-left of Hero & Footer)
                  </span>
                  <input
                    type="text"
                    value={draft.tagline || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.tagline = e.target.value
                      })
                    }
                    className={inputCls}
                  />
                </label>
              </div>
            </div>
          )}

          {/* ==================== MUSIC & VIDEOS ==================== */}
          {tab === 'music' && (
            <div className="space-y-6">
              {/* Latest Release Video */}
              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-5">
                <h2 className="text-[18px] font-medium">Latest Release / Featured Video</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="block text-[12px] text-white/60 mb-1.5">
                      Title Part 1 (White)
                    </span>
                    <input
                      type="text"
                      value={draft.latestRelease?.titleFirst || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.latestRelease.titleFirst = e.target.value
                        })
                      }
                      className={inputCls}
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[12px] text-white/60 mb-1.5">
                      Title Part 2 (Cyan Italic)
                    </span>
                    <input
                      type="text"
                      value={draft.latestRelease?.titleAccent || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.latestRelease.titleAccent = e.target.value
                        })
                      }
                      className={inputCls}
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="block text-[12px] text-white/60 mb-1.5">
                    YouTube Video Link (paste any normal YouTube URL)
                  </span>
                  <input
                    type="text"
                    value={draft.latestRelease?.youtubeEmbedUrl || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.latestRelease.youtubeEmbedUrl = e.target.value
                      })
                    }
                    placeholder="https://www.youtube.com/watch?v=..."
                    className={inputCls}
                  />
                </label>

                <label className="block">
                  <span className="block text-[12px] text-white/60 mb-1.5">
                    Subtitle / Release Date
                  </span>
                  <input
                    type="text"
                    value={draft.latestRelease?.meta || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.latestRelease.meta = e.target.value
                      })
                    }
                    className={inputCls}
                  />
                </label>

                <label className="block">
                  <span className="block text-[12px] text-white/60 mb-1.5">
                    Short Description
                  </span>
                  <textarea
                    rows={2}
                    value={draft.latestRelease?.description || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.latestRelease.description = e.target.value
                      })
                    }
                    className={inputCls}
                  />
                </label>

                <FileUploadField
                  label="Video Thumbnail Cover (16:9)"
                  value={draft.latestRelease?.thumbnail}
                  onChange={(url) =>
                    updateDraft((d) => {
                      d.latestRelease.thumbnail = url
                    })
                  }
                  token={token}
                  mediaType="image"
                />
              </div>

              {/* Marquee Track Names */}
              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-4">
                <h2 className="text-[18px] font-medium">Scrolling Track Marquee</h2>
                <div className="flex flex-wrap gap-2">
                  {(draft.marqueeTracks || []).map((t, idx) => (
                    <span
                      key={`${t}-${idx}`}
                      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black border border-white/15 text-[13px]"
                    >
                      {t}
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.marqueeTracks.splice(idx, 1)
                          })
                        }
                        className="text-white/40 hover:text-rose-400 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMarqueeText}
                    onChange={(e) => setNewMarqueeText(e.target.value)}
                    placeholder="Add song title to marquee..."
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newMarqueeText.trim()) return
                      updateDraft((d) => {
                        d.marqueeTracks.push(newMarqueeText.trim())
                      })
                      setNewMarqueeText('')
                    }}
                    className="px-5 rounded-full bg-white text-[#050C1B] text-[13px] font-medium hover:bg-[#00D4FF] shrink-0 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Discography Releases */}
              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] font-medium">Discography Releases</h2>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((d) => {
                        d.releases.unshift({
                          id: `rel-${Date.now()}`,
                          title: 'New Release',
                          type: 'Single',
                          year: String(new Date().getFullYear()),
                          tracksCount: '1 Track',
                          cover: '/images/album-1.jpg',
                          streamUrl: 'https://open.spotify.com',
                        })
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00D4FF] text-[#050C1B] text-[13px] font-medium hover:bg-white cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Release
                  </button>
                </div>

                <div className="space-y-4">
                  {(draft.releases || []).map((rel, idx) => (
                    <div
                      key={rel.id}
                      className="rounded-[12px] bg-black/60 border border-white/10 p-4 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] text-[#00D4FF] font-medium">
                          #{idx + 1} {rel.title}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.releases.splice(idx, 1)
                            })
                          }
                          className="text-white/45 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <input
                          type="text"
                          value={rel.title}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.releases[idx].title = e.target.value
                            })
                          }
                          placeholder="Title"
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={rel.type}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.releases[idx].type = e.target.value
                            })
                          }
                          placeholder="Album / EP / Single"
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={rel.year}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.releases[idx].year = e.target.value
                            })
                          }
                          placeholder="Year"
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={rel.streamUrl}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.releases[idx].streamUrl = e.target.value
                            })
                          }
                          placeholder="Streaming Link URL"
                          className={inputCls}
                        />
                      </div>
                      <FileUploadField
                        label="Cover Art (1:1 Square)"
                        value={rel.cover}
                        onChange={(url) =>
                          updateDraft((d) => {
                            d.releases[idx].cover = url
                          })
                        }
                        token={token}
                        mediaType="image"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Featured Tracks (with MP3 Audio Upload!) */}
              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-[18px] font-medium">Featured Tracks & Audio Previews</h2>
                    <p className="text-[12px] text-white/50 mt-0.5">
                      Upload an .mp3 or .wav snippet so fans can listen right on the homepage.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((d) => {
                        const num = String(d.featuredTracks.length + 1).padStart(2, '0')
                        d.featuredTracks.push({
                          number: num,
                          title: 'New Track',
                          feat: 'Solo',
                          duration: '3:00',
                          bpm: '124 BPM',
                          album: 'Single',
                          cover: '/images/album-1.jpg',
                          audioSrc: '',
                        })
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00D4FF] text-[#050C1B] text-[13px] font-medium hover:bg-white cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Track
                  </button>
                </div>

                <div className="space-y-4">
                  {(draft.featuredTracks || []).map((track, idx) => (
                    <div
                      key={`${track.number}-${idx}`}
                      className="rounded-[12px] bg-black/60 border border-white/10 p-4 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif-italic text-[20px] text-[#00D4FF]">
                          {track.number} — {track.title}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.featuredTracks.splice(idx, 1)
                            })
                          }
                          className="text-white/45 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <input
                          type="text"
                          value={track.title}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.featuredTracks[idx].title = e.target.value
                            })
                          }
                          placeholder="Track title"
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={track.feat}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.featuredTracks[idx].feat = e.target.value
                            })
                          }
                          placeholder="Featuring / Prod."
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={track.album}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.featuredTracks[idx].album = e.target.value
                            })
                          }
                          placeholder="Album name"
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={track.duration}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.featuredTracks[idx].duration = e.target.value
                            })
                          }
                          placeholder="3:24"
                          className={inputCls}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FileUploadField
                          label="Audio Preview (.mp3 / .wav)"
                          value={track.audioSrc}
                          onChange={(url) =>
                            updateDraft((d) => {
                              d.featuredTracks[idx].audioSrc = url
                            })
                          }
                          token={token}
                          mediaType="audio"
                          allowClear
                        />
                        <FileUploadField
                          label="Track Artwork"
                          value={track.cover}
                          onChange={(url) =>
                            updateDraft((d) => {
                              d.featuredTracks[idx].cover = url
                            })
                          }
                          token={token}
                          mediaType="image"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Streaming Platforms */}
              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] font-medium">Streaming Platform Links</h2>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((d) => {
                        d.streamingPlatforms.push({ name: 'Platform', url: 'https://' })
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/20 text-[12px] hover:border-[#00D4FF] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Platform
                  </button>
                </div>
                <div className="space-y-2.5">
                  {(draft.streamingPlatforms || []).map((p, idx) => (
                    <div key={idx} className="grid grid-cols-[1fr_2fr_auto] gap-2.5 items-center">
                      <input
                        type="text"
                        value={p.name}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.streamingPlatforms[idx].name = e.target.value
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="url"
                        value={p.url}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.streamingPlatforms[idx].url = e.target.value
                          })
                        }
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.streamingPlatforms.splice(idx, 1)
                          })
                        }
                        className="p-2 text-white/40 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== SHOWS & TOUR ==================== */}
          {tab === 'shows' && (
            <div className="space-y-6">
              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] font-medium">Upcoming Shows & Tour Dates</h2>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((d) => {
                        d.shows.unshift({
                          id: `show-${Date.now()}`,
                          date: 'Sat 10 May 2027',
                          city: 'City Name',
                          venue: 'Venue Name · Live Set · 8:00 PM',
                          status: 'Tickets',
                          ticketUrl: '/bookings',
                        })
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00D4FF] text-[#050C1B] text-[13px] font-medium hover:bg-white cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Show Date
                  </button>
                </div>

                <div className="space-y-3.5">
                  {(draft.shows || []).map((show, idx) => (
                    <div
                      key={show.id}
                      className="rounded-[12px] bg-black/60 border border-white/10 p-4 grid grid-cols-1 md:grid-cols-[1fr_1fr_2fr_140px_auto] gap-3 items-center"
                    >
                      <input
                        type="text"
                        value={show.date}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.shows[idx].date = e.target.value
                          })
                        }
                        placeholder="Fri 29 Jan 2027"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={show.city}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.shows[idx].city = e.target.value
                          })
                        }
                        placeholder="City"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={show.venue}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.shows[idx].venue = e.target.value
                          })
                        }
                        placeholder="Venue & Time"
                        className={inputCls}
                      />
                      <select
                        value={show.status}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.shows[idx].status = e.target.value
                          })
                        }
                        className={inputCls}
                      >
                        <option value="Tickets">Tickets</option>
                        <option value="Limited">Limited</option>
                        <option value="Sold Out">Sold Out</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.shows.splice(idx, 1)
                          })
                        }
                        className="p-2 text-white/40 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Headline Concert Spotlight */}
              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-4">
                <h2 className="text-[18px] font-medium">Headline Event Spotlight</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    value={draft.spotlight?.kicker || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.spotlight.kicker = e.target.value
                      })
                    }
                    placeholder="Kicker"
                    className={inputCls}
                  />
                  <input
                    type="text"
                    value={draft.spotlight?.titleAccent || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.spotlight.titleAccent = e.target.value
                      })
                    }
                    placeholder="Cyan Accent Title"
                    className={inputCls}
                  />
                  <input
                    type="text"
                    value={draft.spotlight?.titleRest || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.spotlight.titleRest = e.target.value
                      })
                    }
                    placeholder="Title Suffix"
                    className={inputCls}
                  />
                </div>
                <textarea
                  rows={2}
                  value={draft.spotlight?.description || ''}
                  onChange={(e) =>
                    updateDraft((d) => {
                      d.spotlight.description = e.target.value
                    })
                  }
                  className={inputCls}
                />
                <FileUploadField
                  label="Concert Spotlight Photo (16:10)"
                  value={draft.spotlight?.image}
                  onChange={(url) =>
                    updateDraft((d) => {
                      d.spotlight.image = url
                    })
                  }
                  token={token}
                  mediaType="image"
                />
              </div>

              {/* Fan Ticket RSVPs */}
              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[18px] font-medium">
                      Fan Ticket Early-Access RSVPs ({rsvps.length})
                    </h2>
                    <p className="text-[12px] text-white/50">
                      Fans who clicked “Tickets” on the site and left their email.
                    </p>
                  </div>
                  {rsvps.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(
                          rsvps.map((r) => r.email).join(', ')
                        )
                        showToast('Copied all RSVP emails!')
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/20 text-[12px] hover:border-[#00D4FF] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy All Emails
                    </button>
                  )}
                </div>

                {rsvps.length === 0 ? (
                  <p className="text-[14px] text-white/45 py-6 text-center">
                    No ticket RSVPs yet.
                  </p>
                ) : (
                  <div className="divide-y divide-white/10 border-t border-white/10">
                    {rsvps.map((r) => (
                      <div
                        key={r.id}
                        className="py-3 flex items-center justify-between gap-4 text-[14px]"
                      >
                        <div>
                          <span className="text-white">{r.email}</span>
                          <span className="text-white/45 ml-3 text-[12px]">
                            {r.city} · {r.date}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRsvpDelete(r.id)}
                          className="text-white/35 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== GALLERY ==================== */}
          {tab === 'gallery' && (
            <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-medium">Photo Gallery</h2>
                  <p className="text-[12px] text-white/50">
                    Upload portrait concert or studio shots (4:5 ratio looks cleanest).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.gallery.unshift({
                        id: `gal-${Date.now()}`,
                        src: '/images/gallery-1.jpg',
                        caption: 'New Photo',
                        location: '2026',
                      })
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00D4FF] text-[#050C1B] text-[13px] font-medium hover:bg-white cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Photo
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {(draft.gallery || []).map((photo, idx) => (
                  <div
                    key={photo.id}
                    className="rounded-[12px] bg-black/60 border border-white/10 p-4 space-y-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] text-[#00D4FF]">
                        Photo #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.gallery.splice(idx, 1)
                          })
                        }
                        className="text-white/40 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <FileUploadField
                      value={photo.src}
                      onChange={(url) =>
                        updateDraft((d) => {
                          d.gallery[idx].src = url
                        })
                      }
                      token={token}
                      mediaType="image"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={photo.caption}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.gallery[idx].caption = e.target.value
                          })
                        }
                        placeholder="Caption"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={photo.location}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.gallery[idx].location = e.target.value
                          })
                        }
                        placeholder="Location / Year"
                        className={inputCls}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SHOP / MERCH ==================== */}
          {tab === 'shop' && (
            <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-medium">Official Shop / Merch Items</h2>
                  <p className="text-[12px] text-white/50">
                    Manage products displayed on the `/shop` page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.shopItems.unshift({
                        id: `merch-${Date.now()}`,
                        name: 'New Merch Item',
                        category: 'Apparel',
                        price: 60,
                        badge: 'New Drop',
                        sizes: ['S', 'M', 'L', 'XL'],
                        image: '/images/album-1.jpg',
                        description: 'Limited edition Azumasama official merch.',
                      })
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00D4FF] text-[#050C1B] text-[13px] font-medium hover:bg-white cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Merch Item
                </button>
              </div>

              <div className="space-y-4">
                {(draft.shopItems || []).map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-[12px] bg-black/60 border border-white/10 p-4 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] font-medium text-[#00D4FF]">
                        {item.name} — ${item.price}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.shopItems.splice(idx, 1)
                          })
                        }
                        className="text-white/40 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.shopItems[idx].name = e.target.value
                          })
                        }
                        placeholder="Product Name"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={item.category}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.shopItems[idx].category = e.target.value
                          })
                        }
                        placeholder="Category"
                        className={inputCls}
                      />
                      <input
                        type="number"
                        value={item.price}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.shopItems[idx].price = Number(e.target.value) || 0
                          })
                        }
                        placeholder="Price ($)"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={item.badge}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.shopItems[idx].badge = e.target.value
                          })
                        }
                        placeholder="Badge (New Drop / Limited)"
                        className={inputCls}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={(item.sizes || []).join(', ')}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.shopItems[idx].sizes = e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean)
                          })
                        }
                        placeholder="Sizes (comma separated: S, M, L, XL)"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.shopItems[idx].description = e.target.value
                          })
                        }
                        placeholder="Short description"
                        className={inputCls}
                      />
                    </div>
                    <FileUploadField
                      label="Product Photo"
                      value={item.image}
                      onChange={(url) =>
                        updateDraft((d) => {
                          d.shopItems[idx].image = url
                        })
                      }
                      token={token}
                      mediaType="image"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== BOOKINGS INBOX & CONTACTS ==================== */}
          {tab === 'bookings' && (
            <div className="space-y-6">
              {/* Incoming Promoter Requests */}
              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[18px] font-medium">
                      Promoter Booking Inquiries ({bookings.length})
                    </h2>
                    <p className="text-[12px] text-white/50">
                      Every submission from `/bookings` arrives here in real time.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['all', 'new', 'reviewed', 'confirmed', 'declined'].map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setBookingFilter(f)}
                        className={`px-3 py-1 rounded-full text-[12px] capitalize border transition-colors cursor-pointer ${
                          bookingFilter === f
                            ? 'bg-[#00D4FF] text-[#050C1B] border-[#00D4FF] font-medium'
                            : 'border-white/15 text-white/65 hover:text-white'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredBookings.length === 0 ? (
                  <p className="text-[14px] text-white/45 py-10 text-center">
                    No booking requests in this view yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {filteredBookings.map((bk) => (
                      <div
                        key={bk.id}
                        className="rounded-[12px] bg-black/70 border border-white/10 p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <h3 className="text-[17px] font-medium text-white">
                                {bk.name}
                                {bk.organisation ? (
                                  <span className="text-white/50 font-normal">
                                    {' '}
                                    · {bk.organisation}
                                  </span>
                                ) : null}
                              </h3>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] uppercase tracking-[0.12em] border ${
                                  STATUS_BADGE[bk.status] || STATUS_BADGE.new
                                }`}
                              >
                                {bk.status}
                              </span>
                            </div>
                            <p className="text-[13px] text-[#00D4FF] mt-1">
                              {bk.eventDate} · {bk.cityVenue} · {bk.eventType}
                              {bk.budget ? ` · Budget: ${bk.budget}` : ''}
                            </p>
                            <p className="text-[12px] text-white/55 mt-0.5">
                              {bk.email}
                              {bk.phone ? ` · ${bk.phone}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={bk.status}
                              onChange={(e) =>
                                handleBookingUpdate(bk.id, { status: e.target.value })
                              }
                              className="rounded-full bg-[#141414] border border-white/15 px-3 py-1.5 text-[12px] text-white focus:outline-none focus:border-[#00D4FF]"
                            >
                              <option value="new">New</option>
                              <option value="reviewed">Reviewed</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="declined">Declined</option>
                            </select>
                            <a
                              href={`mailto:${bk.email}?subject=${encodeURIComponent(
                                `Re: Booking Azumasama — ${bk.cityVenue} (${bk.eventDate})`
                              )}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#050C1B] text-[12px] font-medium hover:bg-[#00D4FF]"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              Reply
                            </a>
                            <button
                              type="button"
                              onClick={() => handleBookingDelete(bk.id)}
                              className="p-1.5 text-white/35 hover:text-rose-400 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <p className="text-[14px] text-white/75 bg-white/[0.03] rounded-[8px] p-3.5 leading-relaxed whitespace-pre-wrap">
                          {bk.details}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Public Contact Emails & Socials */}
              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-5">
                <h2 className="text-[18px] font-medium">Public Booking Emails & Social Links</h2>
                <div className="space-y-3">
                  {(draft.booking?.contacts || []).map((c, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={c.label}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.booking.contacts[idx].label = e.target.value
                          })
                        }
                        placeholder="Label (e.g. Bookings)"
                        className={inputCls}
                      />
                      <input
                        type="email"
                        value={c.value}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.booking.contacts[idx].value = e.target.value
                            d.booking.contacts[idx].href = `mailto:${e.target.value}`
                          })
                        }
                        placeholder="bookings@azumasama.com"
                        className={inputCls}
                      />
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-white/10 space-y-3">
                  <span className="block text-[12px] uppercase tracking-[0.14em] text-white/50">
                    Social Links
                  </span>
                  {(draft.socials || []).map((s, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={s.platform}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.socials[idx].platform = e.target.value
                          })
                        }
                        placeholder="Platform"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={s.label}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.socials[idx].label = e.target.value
                          })
                        }
                        placeholder="Handle / Display label"
                        className={inputCls}
                      />
                      <input
                        type="url"
                        value={s.url}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.socials[idx].url = e.target.value
                          })
                        }
                        placeholder="https://..."
                        className={inputCls}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== SETTINGS & SUBDOMAIN ==================== */}
          {tab === 'settings' && (
            <div className="space-y-6">
              {/* Subdomain Architecture Card */}
              <div className="rounded-[14px] bg-[#0E1117] border border-[#00D4FF]/30 p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#00D4FF]">
                  <Globe className="w-5 h-5" />
                  <h2 className="text-[18px] font-medium text-white">
                    Subdomain Setup (`admin.azumasama.com`)
                  </h2>
                </div>
                <p className="text-[14px] text-white/65 leading-relaxed">
                  The app automatically detects any hostname starting with{' '}
                  <code className="text-[#00D4FF] bg-white/5 px-1.5 py-0.5 rounded">
                    admin.
                  </code>{' '}
                  and serves this Admin Portal directly at the root URL.
                </p>
                <div className="rounded-[10px] bg-black/70 border border-white/10 p-4 text-[13px] space-y-2 text-white/75">
                  <p>
                    <strong className="text-white">Local subdomain URL:</strong>{' '}
                    <code className="text-[#00D4FF]">
                      {getAdminSubdomainExample()}
                    </code>{' '}
                    (also works at <code className="text-white/80">/admin</code>)
                  </p>
                  <p>
                    <strong className="text-white">Production DNS (when deploying):</strong>{' '}
                    Add a <code className="text-[#00D4FF]">CNAME</code> record for host{' '}
                    <code className="text-[#00D4FF]">admin</code> pointing to your
                    Render / Railway / VPS app hostname, and attach both{' '}
                    <code className="text-white">azumasama.com</code> and{' '}
                    <code className="text-white">admin.azumasama.com</code> as custom
                    domains on the same service.
                  </p>
                </div>
              </div>

              {/* Change Login Credentials */}
              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 space-y-4">
                <h2 className="text-[18px] font-medium">Change Admin Email & Password</h2>
                <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
                  <label className="block">
                    <span className="block text-[12px] text-white/60 mb-1.5">
                      Admin Email
                    </span>
                    <input
                      type="email"
                      required
                      value={pwForm.newEmail}
                      onChange={(e) =>
                        setPwForm((p) => ({ ...p, newEmail: e.target.value }))
                      }
                      className={inputCls}
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[12px] text-white/60 mb-1.5">
                      Current Password
                    </span>
                    <input
                      type="password"
                      required
                      value={pwForm.currentPassword}
                      onChange={(e) =>
                        setPwForm((p) => ({ ...p, currentPassword: e.target.value }))
                      }
                      className={inputCls}
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[12px] text-white/60 mb-1.5">
                      New Password (min 6 characters)
                    </span>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={pwForm.newPassword}
                      onChange={(e) =>
                        setPwForm((p) => ({ ...p, newPassword: e.target.value }))
                      }
                      className={inputCls}
                    />
                  </label>

                  {pwStatus.text && (
                    <p
                      className={`text-[13px] ${
                        pwStatus.type === 'ok' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {pwStatus.text}
                    </p>
                  )}

                  <button type="submit" className="btn-pill btn-pill-solid">
                    Update Login Credentials
                  </button>
                </form>
              </div>

              {/* Restore Demo Defaults */}
              <div className="rounded-[14px] bg-[#0E1117] border border-white/10 p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-[16px] font-medium">Restore Demo Content</h2>
                  <p className="text-[13px] text-white/50">
                    Resets all website text and lists back to the original demo setup.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-rose-500/40 text-rose-300 text-[13px] hover:bg-rose-500/15 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Demo Defaults
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
