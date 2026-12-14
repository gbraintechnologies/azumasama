import { useState } from 'react'
import { Link } from 'react-router-dom'
import { X, Ticket, MapPin, Calendar } from 'lucide-react'
import { useSiteData } from '../context/SiteDataContext'

/**
 * Kweku Smoke Section 4 Reference:
 * Clean editorial horizontal-ruled tour list with accent italic serif dates,
 * large sans city titles, venue metadata, and interactive ticket CTA.
 */
export default function ShowsSection() {
  const { data: artistData } = useSiteData()
  const [selectedShow, setSelectedShow] = useState(null)
  const [notifiedEmail, setNotifiedEmail] = useState('')
  const [rsvpDone, setRsvpDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleOpenShow = (show) => {
    setSelectedShow(show)
    setNotifiedEmail('')
    setRsvpDone(false)
  }

  const handleRsvp = async (e) => {
    e.preventDefault()
    if (!notifiedEmail.trim() || !selectedShow) return
    setSubmitting(true)
    try {
      await fetch('/api/rsvps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: notifiedEmail.trim(),
          showId: selectedShow.id,
          city: selectedShow.city,
          date: selectedShow.date,
        }),
      })
    } catch {
      // keep UX smooth even if offline
    } finally {
      setSubmitting(false)
      setRsvpDone(true)
    }
  }

  return (
    <section id="shows" className="band bg-black">
      <div className="wrap">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="kicker">ON STAGE</span>
            <h2 className="text-[clamp(34px,5vw,60px)] leading-[1.04] tracking-[-0.025em] font-normal text-white">
              Next <em className="font-serif-italic text-[#00D4FF]">shows</em>
            </h2>
          </div>
          <Link to="/bookings" className="btn-pill btn-pill-ghost self-start sm:self-auto">
            Book a date
          </Link>
        </div>

        {/* Horizontal-Ruled Editorial Show List */}
        <ul className="border-t border-white/[0.14]">
          {artistData.shows.map((show) => {
            const isSoldOut = show.status === 'Sold Out'
            return (
              <li
                key={show.id}
                className="grid grid-cols-1 md:grid-cols-[190px_1fr_auto] gap-3 md:gap-6 items-start md:items-center py-6 border-b border-white/[0.14] group"
              >
                {/* Date in Signature Electric Cyan Italic Serif */}
                <span className="font-serif-italic text-[22px] sm:text-[24px] text-[#00D4FF] leading-snug">
                  {show.date}
                </span>

                {/* City & Venue */}
                <div>
                  <h3 className="text-[26px] sm:text-[30px] font-normal tracking-[-0.02em] text-white group-hover:text-[#00D4FF] transition-colors">
                    {show.city}
                  </h3>
                  <p className="text-[15px] text-white/62 mt-0.5">{show.venue}</p>
                </div>

                {/* Right Ticket Pill */}
                <div className="mt-2 md:mt-0">
                  {isSoldOut ? (
                    <span className="inline-flex items-center justify-center rounded-full px-6 py-2.5 text-[14px] border border-white/15 text-white/40 cursor-not-allowed">
                      Sold Out
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenShow(show)}
                      className="btn-pill btn-pill-ghost !min-h-[42px] !py-2 !px-6 text-[14px]"
                    >
                      {show.status}
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Ticket / RSVP Modal for Demo Shows */}
      {selectedShow && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Tickets for ${selectedShow.city}`}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedShow(null)
          }}
        >
          <div className="relative w-full max-w-md rounded-[16px] bg-[#141414] border border-white/15 p-7 shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
            <button
              type="button"
              onClick={() => setSelectedShow(null)}
              aria-label="Close ticket modal"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/70 border border-white/15 text-white flex items-center justify-center hover:bg-[#00D4FF] hover:text-[#050C1B] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="kicker !mb-2">LIVE TICKET ACCESS</span>
            <h3 className="text-[32px] leading-tight text-white">
              {selectedShow.city}
            </h3>

            <div className="mt-4 space-y-2 text-[14px] text-white/70">
              <p className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-[#00D4FF] shrink-0" />
                {selectedShow.date}
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#00D4FF] shrink-0" />
                {selectedShow.venue}
              </p>
            </div>

            {!rsvpDone ? (
              <form onSubmit={handleRsvp} className="mt-6 space-y-4">
                <p className="text-[14px] text-white/60 leading-relaxed">
                  Enter your email to receive early ticket drop links and VIP upgrades for{' '}
                  {selectedShow.city}.
                </p>
                <input
                  type="email"
                  required
                  value={notifiedEmail}
                  onChange={(e) => setNotifiedEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-[8px] bg-black border border-white/15 px-4 py-3.5 text-[15px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#00D4FF]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-pill btn-pill-solid w-full disabled:opacity-60"
                >
                  <Ticket className="w-4 h-4" />
                  {submitting ? 'Saving...' : 'Reserve Early Access'}
                </button>
              </form>
            ) : (
              <div className="mt-6 rounded-[10px] bg-black border border-[#00D4FF]/40 p-5 text-center">
                <p className="text-[#00D4FF] font-medium">You’re on the list</p>
                <p className="text-[14px] text-white/65 mt-1">
                  We’ll send the {selectedShow.city} ticket link to{' '}
                  <span className="text-white">{notifiedEmail}</span>.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
